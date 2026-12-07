import type { Priority, Role, Status } from "@/lib/domain";

/**
 * Hard-coded fixtures for Module 1.
 *
 * Every page renders from this file; Module 2 swaps these helpers for Prisma
 * queries against `tickets`, `comments` and `status_history` without changing
 * the components, because the shapes below mirror the Prisma models.
 *
 * Timestamps are fixed ISO strings: relative formatting would call `Date.now()`
 * during prerendering, which Cache Components rejects.
 */

export type MockComment = {
  id: string;
  authorName: string;
  authorRole: Role;
  body: string;
  createdAt: string;
};

export type MockTicket = {
  id: string;
  reference: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  requesterName: string;
  requesterEmail: string;
  assigneeName: string | null;
  createdAt: string;
  resolvedAt: string | null;
  comments: MockComment[];
};

export const MOCK_TICKETS: readonly MockTicket[] = [
  {
    id: "9f1c1a10-0001-4b1e-9a10-000000000001",
    reference: "HD-1042",
    title: "Cannot export invoice history to CSV",
    description:
      "The Export button on Billing → Invoices spins forever and the CSV never downloads. Tried Chrome and Firefox, same result. I need the export for our quarterly reconciliation.",
    status: "in_progress",
    priority: "high",
    requesterName: "Priya Nair",
    requesterEmail: "customer@demo.test",
    assigneeName: "Marco Silva",
    createdAt: "2026-12-01T09:12:00.000Z",
    resolvedAt: null,
    comments: [
      {
        id: "c-1042-1",
        authorName: "Marco Silva",
        authorRole: "agent",
        body: "Thanks for the report. I can reproduce it on accounts with more than 500 invoices — the export job times out server-side. Escalating to engineering.",
        createdAt: "2026-12-01T11:40:00.000Z",
      },
      {
        id: "c-1042-2",
        authorName: "Priya Nair",
        authorRole: "customer",
        body: "Appreciated. Is there a workaround in the meantime? I only need November.",
        createdAt: "2026-12-02T08:05:00.000Z",
      },
      {
        id: "c-1042-3",
        authorName: "Dana Whitfield",
        authorRole: "admin",
        body: "A date-range filter is going out with the next release. I have attached the November statement to your account manually.",
        createdAt: "2026-12-03T15:22:00.000Z",
      },
    ],
  },
  {
    id: "9f1c1a10-0002-4b1e-9a10-000000000002",
    reference: "HD-1043",
    title: "Password reset email never arrives",
    description:
      "I requested a reset link twice this morning and nothing shows up — not even in spam. Our mail gateway may be dropping it.",
    status: "open",
    priority: "urgent",
    requesterName: "Priya Nair",
    requesterEmail: "customer@demo.test",
    assigneeName: null,
    createdAt: "2026-12-05T07:30:00.000Z",
    resolvedAt: null,
    comments: [],
  },
  {
    id: "9f1c1a10-0003-4b1e-9a10-000000000003",
    reference: "HD-1044",
    title: "Seat count wrong after upgrade",
    description:
      "We upgraded from 10 to 25 seats yesterday but the admin console still shows 10. Billing already charged the new amount.",
    status: "resolved",
    priority: "medium",
    requesterName: "Priya Nair",
    requesterEmail: "customer@demo.test",
    assigneeName: "Marco Silva",
    createdAt: "2026-11-26T13:45:00.000Z",
    resolvedAt: "2026-11-27T10:10:00.000Z",
    comments: [
      {
        id: "c-1044-1",
        authorName: "Marco Silva",
        authorRole: "agent",
        body: "The licence sync job had not run for your workspace. Forced a sync and the console now shows 25 seats.",
        createdAt: "2026-11-27T10:08:00.000Z",
      },
      {
        id: "c-1044-2",
        authorName: "Priya Nair",
        authorRole: "customer",
        body: "Confirmed, it shows 25 now. Thank you for the quick turnaround.",
        createdAt: "2026-11-27T10:10:00.000Z",
      },
    ],
  },
  {
    id: "9f1c1a10-0004-4b1e-9a10-000000000004",
    reference: "HD-1045",
    title: "Dashboard charts blank on Safari 17",
    description:
      "Every chart on the analytics dashboard renders as an empty grey box in Safari 17.2. Works fine in Chrome.",
    status: "closed",
    priority: "low",
    requesterName: "Priya Nair",
    requesterEmail: "customer@demo.test",
    assigneeName: "Dana Whitfield",
    createdAt: "2026-11-18T16:05:00.000Z",
    resolvedAt: "2026-11-20T09:00:00.000Z",
    comments: [
      {
        id: "c-1045-1",
        authorName: "Dana Whitfield",
        authorRole: "admin",
        body: "Fixed by shipping the SVG renderer for Safari. Closing this out — reopen if you see it again after the next deploy.",
        createdAt: "2026-11-20T09:00:00.000Z",
      },
    ],
  },
  {
    id: "9f1c1a10-0005-4b1e-9a10-000000000005",
    reference: "HD-1046",
    title: "SSO login loops back to sign-in page",
    description:
      "SAML login succeeds at the identity provider, then bounces back to the sign-in page with no error message.",
    status: "open",
    priority: "high",
    requesterName: "Tomas Berg",
    requesterEmail: "tomas.berg@northwind.example",
    assigneeName: "Marco Silva",
    createdAt: "2026-12-04T18:20:00.000Z",
    resolvedAt: null,
    comments: [
      {
        id: "c-1046-1",
        authorName: "Marco Silva",
        authorRole: "agent",
        body: "Could you send the SAML response from the browser network tab? The assertion audience looks mismatched.",
        createdAt: "2026-12-05T09:15:00.000Z",
      },
    ],
  },
  {
    id: "9f1c1a10-0006-4b1e-9a10-000000000006",
    reference: "HD-1047",
    title: "Audit log missing role change events",
    description:
      "Role changes made in the admin console last week do not appear in the audit log export.",
    status: "in_progress",
    priority: "medium",
    requesterName: "Hannah Okafor",
    requesterEmail: "hannah.okafor@lumen.example",
    assigneeName: "Dana Whitfield",
    createdAt: "2026-12-02T10:00:00.000Z",
    resolvedAt: null,
    comments: [],
  },
  {
    id: "9f1c1a10-0007-4b1e-9a10-000000000007",
    reference: "HD-1048",
    title: "Webhook retries hammer our endpoint",
    description:
      "After a 500 response, the webhook is retried every second for ten minutes. We expected exponential backoff.",
    status: "open",
    priority: "medium",
    requesterName: "Tomas Berg",
    requesterEmail: "tomas.berg@northwind.example",
    assigneeName: null,
    createdAt: "2026-12-06T08:40:00.000Z",
    resolvedAt: null,
    comments: [],
  },
  {
    id: "9f1c1a10-0008-4b1e-9a10-000000000008",
    reference: "HD-1049",
    title: "Request: dark mode for the admin console",
    description:
      "Feature request from our ops team — the console is very bright during night shifts.",
    status: "closed",
    priority: "low",
    requesterName: "Hannah Okafor",
    requesterEmail: "hannah.okafor@lumen.example",
    assigneeName: "Marco Silva",
    createdAt: "2026-11-12T12:00:00.000Z",
    resolvedAt: "2026-11-13T08:30:00.000Z",
    comments: [],
  },
] as const;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return `${dateTimeFormatter.format(new Date(iso))} UTC`;
}

export type MockViewer = { email: string; role: Role };

/**
 * Customers only ever see their own tickets; agents and admins see the queue.
 * Module 2 replaces this with the equivalent `where` clause in Prisma.
 */
export function listMockTickets(viewer: MockViewer): MockTicket[] {
  const visible =
    viewer.role === "customer"
      ? MOCK_TICKETS.filter((ticket) => ticket.requesterEmail === viewer.email)
      : MOCK_TICKETS;

  return [...visible].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getMockTicket(id: string): MockTicket | undefined {
  return MOCK_TICKETS.find((ticket) => ticket.id === id);
}

export function canViewTicket(ticket: MockTicket, viewer: MockViewer): boolean {
  return viewer.role !== "customer" || ticket.requesterEmail === viewer.email;
}

export type MockStats = {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  unassigned: number;
};

export function getMockStats(): MockStats {
  return {
    total: MOCK_TICKETS.length,
    open: MOCK_TICKETS.filter((ticket) => ticket.status === "open").length,
    inProgress: MOCK_TICKETS.filter((ticket) => ticket.status === "in_progress").length,
    resolved: MOCK_TICKETS.filter((ticket) => ticket.status === "resolved").length,
    unassigned: MOCK_TICKETS.filter((ticket) => ticket.assigneeName === null).length,
  };
}
