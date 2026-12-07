import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicConfig } from "@/lib/env";

export type ProxySessionResult = {
  /** Response that carries any refreshed auth cookies. */
  response: NextResponse;
  /** Authenticated Supabase user id, or `null` when there is no session. */
  userId: string | null;
};

/**
 * Refreshes the Supabase auth cookies for a request and reports whether the
 * caller is signed in.
 *
 * `auth.getUser()` is used instead of `getSession()` because only `getUser()`
 * validates the JWT with Supabase — `getSession()` would trust whatever the
 * cookie claims.
 */
export async function refreshSupabaseSession(request: NextRequest): Promise<ProxySessionResult> {
  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabasePublicConfig();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, userId: user?.id ?? null };
}
