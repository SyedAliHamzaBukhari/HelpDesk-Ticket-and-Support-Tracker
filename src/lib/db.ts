import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

/**
 * Prisma client singleton.
 *
 * Prisma 7 uses the query compiler with a driver adapter, so the connection
 * string is passed explicitly. `DATABASE_URL` must be the **pooled** Supabase
 * connection (Supavisor, port 6543) at runtime; `DIRECT_URL` is only used by
 * `prisma migrate` (see `prisma7.config.ts`).
 *
 * Prisma bypasses Row Level Security, so every query issued through this client
 * must be scoped by the caller after a server-side role check.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set — cannot create a Prisma client.");
  }

  const client = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }
  return client;
}
