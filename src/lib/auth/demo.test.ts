// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DEMO_USERS,
  createDemoSessionToken,
  readDemoSessionToken,
  verifyDemoCredentials,
} from "@/lib/auth/demo";

describe("demo auth", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("accepts the seeded credentials for each role", () => {
    for (const user of DEMO_USERS) {
      expect(verifyDemoCredentials(user.email, user.password)?.role).toBe(user.role);
    }
  });

  it("rejects a wrong password and unknown users", () => {
    expect(verifyDemoCredentials("customer@demo.test", "customer124")).toBeNull();
    expect(verifyDemoCredentials("nobody@demo.test", "customer123")).toBeNull();
  });

  it("round-trips a signed session token", async () => {
    const user = DEMO_USERS[1];
    const token = await createDemoSessionToken(user);
    const session = await readDemoSessionToken(token);

    expect(session).toMatchObject({ userId: user.id, email: user.email, role: "agent" });
  });

  it("rejects a tampered payload", async () => {
    const token = await createDemoSessionToken(DEMO_USERS[0]);
    const [, signature] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: DEMO_USERS[2].id, email: DEMO_USERS[2].email, role: "admin", exp: Date.now() + 60_000 }),
    ).toString("base64url");

    expect(await readDemoSessionToken(`${forgedPayload}.${signature}`)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await createDemoSessionToken(DEMO_USERS[0]);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 1000 * 60 * 60 * 24 * 8);

    expect(await readDemoSessionToken(token)).toBeNull();
  });

  it("rejects missing or malformed tokens", async () => {
    expect(await readDemoSessionToken(undefined)).toBeNull();
    expect(await readDemoSessionToken("not-a-token")).toBeNull();
  });
});
