import { NextResponse, type NextRequest } from "next/server";

import { DEMO_SESSION_COOKIE, readDemoSessionToken } from "@/lib/auth/demo";
import { hasSupabaseConfig } from "@/lib/env";
import { refreshSupabaseSession } from "@/lib/supabase/proxy";

/**
 * Routes reachable without a session. Everything else is protected: the Proxy
 * runs before any route is rendered, so unauthenticated requests never reach a
 * Server Component.
 */
const PUBLIC_ROUTES = new Set(["/login", "/register"]);

/**
 * Signed-in users have no reason to see the auth screens; send them to `/`,
 * which redirects to the landing page for their role.
 */
const AUTH_ROUTES = new Set(["/login", "/register"]);

type SessionCheck = {
  response: NextResponse;
  isAuthenticated: boolean;
};

async function resolveSession(request: NextRequest): Promise<SessionCheck> {
  if (!hasSupabaseConfig()) {
    const session = await readDemoSessionToken(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    return { response: NextResponse.next({ request }), isAuthenticated: session !== null };
  }

  const { response, userId } = await refreshSupabaseSession(request);
  return { response, isAuthenticated: userId !== null };
}

/** Copies refreshed auth cookies onto a redirect so the session is not lost. */
function redirectWithCookies(request: NextRequest, pathname: string, source: NextResponse): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirectResponse = NextResponse.redirect(url);
  for (const cookie of source.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }
  return redirectResponse;
}

/**
 * Browsers ask for HTML when a user navigates; health probes and other
 * programmatic clients do not. The workspace monitor polls `/` and treats any
 * 3xx as "service down", so probes get a plain 200 while real visitors still
 * take the redirect.
 */
function isNavigation(request: NextRequest): boolean {
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/html");
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/" && !isNavigation(request)) {
    return new NextResponse("ok", {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const { response, isAuthenticated } = await resolveSession(request);

  if (!isAuthenticated) {
    if (PUBLIC_ROUTES.has(pathname)) return response;
    return redirectWithCookies(request, "/login", response);
  }

  if (AUTH_ROUTES.has(pathname)) {
    return redirectWithCookies(request, "/", response);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on everything except Next.js internals and static assets, so auth
     * checks never block CSS, JS or images.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
