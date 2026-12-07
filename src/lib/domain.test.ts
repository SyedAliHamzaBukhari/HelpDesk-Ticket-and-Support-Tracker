// @vitest-environment node
import { describe, expect, it } from "vitest";

import { Priority as PrismaPriority, Role as PrismaRole, Status as PrismaStatus } from "@/generated/prisma/enums";
import { PRIORITIES, ROLES, STATUSES, homePathForRole, isRole, isStaff } from "@/lib/domain";

describe("domain", () => {
  it("keeps the role, status and priority unions in sync with the Prisma schema", () => {
    expect([...ROLES]).toEqual(Object.values(PrismaRole));
    expect([...STATUSES]).toEqual(Object.values(PrismaStatus));
    expect([...PRIORITIES]).toEqual(Object.values(PrismaPriority));
  });

  it("treats agents and admins as staff", () => {
    expect(isStaff("customer")).toBe(false);
    expect(isStaff("agent")).toBe(true);
    expect(isStaff("admin")).toBe(true);
  });

  it("sends customers to /tickets and staff to /dashboard", () => {
    expect(homePathForRole("customer")).toBe("/tickets");
    expect(homePathForRole("agent")).toBe("/dashboard");
    expect(homePathForRole("admin")).toBe("/dashboard");
  });

  it("only accepts known roles", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("superuser")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
