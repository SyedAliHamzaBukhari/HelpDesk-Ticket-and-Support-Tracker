/**
 * Demo-mode authentication.
 *
 * Module 1 ships without a provisioned Supabase project, so the app can run in
 * a self-contained demo mode: three seeded accounts, one per role, and a signed
 * session cookie. This module is deliberately free of Node-only APIs so the
 * Proxy (which may run on the Edge runtime) can verify the cookie with the same
 * code path as the server components.
 *
 * Nothing here is used when Supabase is configured — see `session.ts`.
 */

import type { Role } from "@/lib/domain";
import { getDemoSessionSecret } from "@/lib/env";

export const DEMO_SESSION_COOKIE = "helpdesk_demo_session";
export const DEMO_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export type DemoUser = {
  id: string;
  email: string;
  password: string;
  name: string;
  role: Role;
};

/**
 * The three accounts described in the Module 1 brief ("create 3 demo users").
 * In a Supabase project these are real auth users plus a `profiles` row; here
 * they are static records so the app has no external dependency.
 */
export const DEMO_USERS: readonly DemoUser[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    email: "customer@demo.test",
    password: "customer123",
    name: "Priya Nair",
    role: "customer",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    email: "agent@demo.test",
    password: "agent123",
    name: "Marco Silva",
    role: "agent",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    email: "admin@demo.test",
    password: "admin123",
    name: "Dana Whitfield",
    role: "admin",
  },
] as const;

export function findDemoUserByEmail(email: string): DemoUser | undefined {
  const normalised = email.trim().toLowerCase();
  return DEMO_USERS.find((user) => user.email === normalised);
}

export function findDemoUserById(id: string): DemoUser | undefined {
  return DEMO_USERS.find((user) => user.id === id);
}

/** Length-independent comparison so a wrong password leaks no timing signal. */
function safeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let mismatch = a.length === b.length ? 0 : 1;
  for (let index = 0; index < length; index += 1) {
    mismatch |= (a.charCodeAt(index) || 0) ^ (b.charCodeAt(index) || 0);
  }
  return mismatch === 0;
}

export function verifyDemoCredentials(email: string, password: string): DemoUser | null {
  const user = findDemoUserByEmail(email);
  if (!user) {
    // Still compare against a dummy value to keep the failure path uniform.
    safeEqual(password, "not-a-real-password");
    return null;
  }
  return safeEqual(user.password, password) ? user : null;
}

// ---------------------------------------------------------------------------
// Signed session cookie
// ---------------------------------------------------------------------------

export type DemoSession = {
  userId: string;
  email: string;
  role: Role;
  name: string;
  expiresAt: number;
};

type SessionPayload = Omit<DemoSession, "expiresAt"> & { exp: number };

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, "="));
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function importKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getDemoSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** Creates the cookie value: `base64url(payload).base64url(hmac)`. */
export async function createDemoSessionToken(user: DemoUser): Promise<string> {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    exp: Date.now() + DEMO_SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await importKey(), encoder.encode(encodedPayload));
  return `${encodedPayload}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Returns the session for a valid, unexpired token, otherwise `null`. */
export async function readDemoSessionToken(token: string | undefined): Promise<DemoSession | null> {
  if (!token) return null;

  const [encodedPayload, encodedSignature] = token.split(".");
  if (!encodedPayload || !encodedSignature) return null;

  let signatureIsValid = false;
  try {
    signatureIsValid = await crypto.subtle.verify(
      "HMAC",
      await importKey(),
      fromBase64Url(encodedSignature),
      encoder.encode(encodedPayload),
    );
  } catch {
    return null;
  }
  if (!signatureIsValid) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encodedPayload))) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    if (typeof payload.userId !== "string" || typeof payload.role !== "string") return null;
    // The user must still exist, so deleting a demo account invalidates sessions.
    const user = findDemoUserById(payload.userId);
    if (!user) return null;
    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      expiresAt: payload.exp,
    };
  } catch {
    return null;
  }
}
