"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { DEMO_SESSION_COOKIE, DEMO_SESSION_MAX_AGE_SECONDS, createDemoSessionToken, verifyDemoCredentials } from "@/lib/auth/demo";
import { getDb } from "@/lib/db";
import { homePathForRole, type Role } from "@/lib/domain";
import { getAuthMode, isDemoMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema, type LoginValues, type RegisterValues } from "@/lib/validation/auth";

export type AuthActionState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

function firstFieldErrors(error: { flatten(): { fieldErrors: Record<string, string[] | undefined> } }) {
  const flattened = error.flatten().fieldErrors;
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(flattened)) {
    if (value && value.length > 0) fieldErrors[key] = value;
  }
  return fieldErrors;
}

/**
 * Reads the role for a freshly authenticated Supabase user.
 *
 * The role lives in `public.profiles`, not in the auth session, so it is always
 * looked up server-side. A missing profile (signup trigger not installed yet)
 * falls back to the least privileged role.
 */
async function resolveRole(userId: string): Promise<Role> {
  const profile = await getDb().profile.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  return profile?.role ?? "customer";
}

export async function loginAction(values: LoginValues): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors: firstFieldErrors(parsed.error) };
  }

  if (isDemoMode()) {
    const demoUser = verifyDemoCredentials(parsed.data.email, parsed.data.password);
    if (!demoUser) {
      return { status: "error", message: "Incorrect email or password." };
    }

    const token = await createDemoSessionToken(demoUser);
    const cookieStore = await cookies();
    cookieStore.set(DEMO_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: DEMO_SESSION_MAX_AGE_SECONDS,
    });

    redirect(homePathForRole(demoUser.role));
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { status: "error", message: "Incorrect email or password." };
  }

  const role = await resolveRole(data.user.id);
  redirect(homePathForRole(role));
}

export async function registerAction(values: RegisterValues): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors: firstFieldErrors(parsed.error) };
  }

  if (getAuthMode() === "demo") {
    return {
      status: "error",
      message:
        "Registration needs a Supabase project. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, or sign in with one of the demo accounts.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // `handle_new_user` (supabase/sql/001_profile_trigger.sql) copies the
      // metadata into a profiles row with the default `customer` role.
      data: { full_name: parsed.data.fullName },
    },
  });

  if (error) {
    return { status: "error", message: error.message };
  }

  if (!data.session) {
    // Email confirmation is enabled in the Supabase project.
    return {
      status: "error",
      message: "Account created. Confirm your email address, then sign in.",
    };
  }

  const role = await resolveRole(data.user!.id);
  redirect(homePathForRole(role));
}

export async function logoutAction(): Promise<never> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_SESSION_COOKIE);
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
