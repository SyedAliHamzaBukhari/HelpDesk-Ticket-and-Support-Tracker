import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { TicketTable } from "@/components/ticket-table";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { listMockTickets } from "@/lib/data/mock-tickets";
import { isStaff } from "@/lib/domain";

export const metadata: Metadata = { title: "Tickets" };

// The viewer decides which tickets are visible, so this route reads the session.
export const instant = false;

export default async function TicketsPage() {
  const user = await requireUser();
  const tickets = listMockTickets({ email: user.email, role: user.role });
  const staff = isStaff(user.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{staff ? "Tickets" : "My tickets"}</h1>
          <p className="text-sm text-muted-foreground">
            {staff
              ? "Every ticket in the queue, newest first."
              : "Tickets you have raised, newest first."}{" "}
            {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"} · mock data
          </p>
        </div>
        <Link href="/tickets/new" className={buttonVariants()}>
          <PlusIcon data-icon="inline-start" />
          New ticket
        </Link>
      </div>

      <TicketTable tickets={tickets} viewerRole={user.role} />
    </div>
  );
}
