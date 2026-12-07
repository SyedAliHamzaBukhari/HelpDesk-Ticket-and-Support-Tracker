/**
 * Environment access.
 *
 * The app runs in one of two modes:
 *
 * - **supabase** — real Supabase Auth + Prisma. Used whenever
 *   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set.
 * - **demo** — no Supabase project configured. Three built-in accounts
 *   (customer / agent / admin) sign in against an HMAC-signed cookie so the
 *   role-based routing and the UI can be exercised locally. Demo mode is a
 *   Module 1 scaffold: Module 2 replaces the mock data with real queries.
 *
 * `DEMO_MODE=0` disables the fallback and makes missing Supabase config a hard
 * error, which is what you want in staging and production.
 */

export type AuthMode = "supabase" | "demo";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
const demoModeFlag = process.env.DEMO_MODE?.trim().toLowerCase();
const demoDisabled = demoModeFlag === "0" || demoModeFlag === "false";

export function hasSupabaseConfig(): boolean {
  return supabaseUrl.length > 0 && supabaseAnonKey.length > 0;
}

export function getAuthMode(): AuthMode {
  return hasSupabaseConfig() ? "supabase" : "demo";
}

export function isDemoMode(): boolean {
  if (hasSupabaseConfig()) return false;
  if (demoDisabled) {
    throw new Error(
      "Supabase is not configured and DEMO_MODE is disabled. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return true;
}

/** Public Supabase config, safe to hand to the browser client. */
export function getSupabasePublicConfig() {
  if (!hasSupabaseConfig()) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return { url: supabaseUrl, anonKey: supabaseAnonKey };
}

export function getDemoSessionSecret(): string {
  const secret = process.env.DEMO_SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("DEMO_SESSION_SECRET must be set (16+ characters) when running in demo mode.");
  }
  // Development-only fallback so `npm run dev` works on a fresh clone.
  return "helpdesk-demo-session-secret-dev-only";
}
