import Link from "next/link";

import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, type MockTicket } from "@/lib/data/mock-tickets";
import type { Role } from "@/lib/domain";

/**
 * Static ticket list. Module 2 replaces `tickets` with a Prisma query and adds
 * pagination, but the markup stays the same.
 */
export function TicketTable({ tickets, viewerRole }: { tickets: MockTicket[]; viewerRole: Role }) {
  if (tickets.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No tickets yet. Create one to get started.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-24">Ticket</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead className="w-32">Status</TableHead>
            <TableHead className="w-28">Priority</TableHead>
            {viewerRole !== "customer" ? <TableHead className="w-44">Requester</TableHead> : null}
            <TableHead className="w-40">Assignee</TableHead>
            <TableHead className="w-32">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow key={ticket.id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{ticket.reference}</TableCell>
              <TableCell className="w-[34%] max-w-0">
                <Link href={`/tickets/${ticket.id}`} className="block truncate font-medium hover:underline">
                  {ticket.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">{ticket.description}</p>
              </TableCell>
              <TableCell>
                <StatusBadge status={ticket.status} />
              </TableCell>
              <TableCell>
                <PriorityBadge priority={ticket.priority} />
              </TableCell>
              {viewerRole !== "customer" ? <TableCell className="text-sm">{ticket.requesterName}</TableCell> : null}
              <TableCell className="text-sm">
                {ticket.assigneeName ?? <span className="text-muted-foreground">Unassigned</span>}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{formatDate(ticket.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
