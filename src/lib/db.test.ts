// @vitest-environment node
import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { getDb } from "@/lib/db";

/**
 * Exercises the real schema against the database in DATABASE_URL, so the
 * migration is verified and not just generated. Skipped when no database is
 * configured (for example in a bare CI container).
 */
const hasDatabase = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabase)("prisma schema", () => {
  it("stores a ticket with comments and status history", async () => {
    const db = getDb();
    const id = randomUUID();
    const email = `vitest-${id}@example.test`;

    try {
      await db.profile.create({ data: { id, email } });

      const profile = await db.profile.findUniqueOrThrow({ where: { id } });
      expect(profile.role).toBe("customer");

      const ticket = await db.ticket.create({
        data: {
          title: "Printer on fire",
          description: "Literally on fire.",
          priority: "urgent",
          createdById: id,
        },
      });

      await db.comment.create({ data: { ticketId: ticket.id, authorId: id, body: "Still on fire." } });
      await db.statusHistory.create({
        data: { ticketId: ticket.id, fromStatus: "open", toStatus: "in_progress", changedById: id },
      });

      const loaded = await db.ticket.findFirstOrThrow({
        where: { createdById: id, status: "open" },
        include: { comments: true, statusHistory: true, createdBy: true },
      });

      expect(loaded.comments).toHaveLength(1);
      expect(loaded.statusHistory).toHaveLength(1);
      expect(loaded.createdBy.email).toBe(email);
    } finally {
      // Cascades clean up comments and status history.
      await db.ticket.deleteMany({ where: { createdById: id } });
      await db.profile.deleteMany({ where: { id } });
    }
  });
});
