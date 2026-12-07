import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { getDb } from "@/lib/db";
import { homePathForRole, isStaff, type Role } from "@/lib/domain";
import { isDemoMode } from "@/lib/env";
import { DEMO_SESSION_COOKIE, readDemoSessionToken } from "@/lib/auth/demo";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

function nameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? email;
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Resolves the signed-in user **on the server**.
 *
 * - Demo mode: verified HMAC-signed cookie (see `auth/demo.ts`).
 * - Supabase mode: validated JWT via `auth.getUser()`, then the role is read
 *   from the `profiles` table with Prisma. The role is never taken from the
 *   browser session or from user-editable metadata.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const session = await readDemoSessionToken(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
    if (!session) return null;
    return { id: session.userId, email: session.email, name: session.name, role: session.role };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const metadataName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";
  const email = user.email ?? "";

  // Prisma bypasses RLS, so this read is authoritative: the role always comes
  // from the database row, never from the JWT or from client state.
  const profile = await getDb().profile.findUnique({
    where: { id: user.id },
    select: { role: true },
  });

  return {
    id: user.id,
    email,
    name: metadataName || nameFromEmail(email),
    // Default to the least privileged role if the profile row is missing
    // (for example when the signup trigger has not been applied yet).
    role: profile?.role ?? "customer",
  };
});

/** Requires any signed-in user, otherwise redirects to the login page. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Requires one of the given roles. Customers hitting staff-only URLs are sent
 * back to their own landing page, and vice versa.
 */
export async function requireRole(roles: readonly Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) {
    redirect(homePathForRole(user.role));
  }
  return user;
}

export async function requireStaff(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isStaff(user.role)) redirect(homePathForRole(user.role));
  return user;
}
