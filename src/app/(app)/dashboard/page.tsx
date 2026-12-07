import type { Metadata } from "next";
import { InboxIcon, CircleCheckIcon, ClockIcon, UsersIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Dashboard" };

// The parent layout blocks on the staff role check, so this segment blocks too.
export const instant = false;

const PLACEHOLDER_CARDS = [
  { title: "Open tickets", description: "Tickets waiting for first response.", icon: InboxIcon },
  { title: "In progress", description: "Tickets an agent is actively working on.", icon: ClockIcon },
  { title: "Resolved this week", description: "Closed out in the last seven days.", icon: CircleCheckIcon },
  { title: "Unassigned", description: "Tickets with no owner yet.", icon: UsersIcon },
] as const;

/**
 * Placeholder dashboard. The cards intentionally render no numbers: Module 2
 * replaces them with aggregate Prisma queries.
 */
export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Queue health at a glance. Metrics are wired up in Module 2.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLACEHOLDER_CARDS.map((card) => (
          <Card key={card.title}>
            <CardHeader>
              <CardDescription className="flex items-center gap-2">
                <card.icon className="size-4" />
                {card.title}
              </CardDescription>
              <CardTitle className="text-3xl tabular-nums text-muted-foreground">—</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What lands here in Module 2</CardTitle>
          <CardDescription>
            Status and priority breakdowns, tickets per agent, SLA breaches and the oldest unresolved
            ticket — all read through Prisma once the data layer replaces the mock fixtures.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The route is already staff-only: customers who open <code className="font-mono text-xs">/dashboard</code>{" "}
          are redirected to their ticket list by the server-side role check.
        </CardContent>
      </Card>
    </div>
  );
}
