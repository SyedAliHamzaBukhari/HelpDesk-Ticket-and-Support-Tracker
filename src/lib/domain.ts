/**
 * Domain types shared by server and client code.
 *
 * These mirror the Prisma enums in `prisma/schema.prisma`. They are declared
 * here (instead of being imported from the generated Prisma client) so client
 * components never pull the generated server client into the browser bundle.
 * `src/lib/domain.test.ts` asserts that both lists stay in sync.
 */

export const ROLES = ["customer", "agent", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const STATUSES = ["open", "in_progress", "resolved", "closed"] as const;
export type Status = (typeof STATUSES)[number];

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const ROLE_LABELS: Record<Role, string> = {
  customer: "Customer",
  agent: "Agent",
  admin: "Admin",
};

/** Agents and admins share the staff UI; customers get the self-service UI. */
export function isStaff(role: Role): boolean {
  return role === "agent" || role === "admin";
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Landing page after login, and the fallback for `/`. */
export function homePathForRole(role: Role): "/tickets" | "/dashboard" {
  return isStaff(role) ? "/dashboard" : "/tickets";
}
