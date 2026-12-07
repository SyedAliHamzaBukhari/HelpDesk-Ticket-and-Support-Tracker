import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { PriorityBadge } from "@/components/priority-badge";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth/session";
import { canViewTicket, formatDateTime, getMockTicket } from "@/lib/data/mock-tickets";
import { ROLE_LABELS } from "@/lib/domain";

export const instant = false;

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const ticket = getMockTicket(id);
  return { title: ticket ? ticket.reference : "Ticket not found" };
}

export default async function TicketDetailPage({ params }: PageProps) {
  const { id } = await params;
  const user = await requireUser();
  const ticket = getMockTicket(id);

  // Customers must not be able to read somebody else's ticket by guessing a URL.
  if (!ticket || !canViewTicket(ticket, { email: user.email, role: user.role })) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/tickets" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeftIcon data-icon="inline-start" />
          Back to tickets
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-muted-foreground">{ticket.reference}</span>
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{ticket.title}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm leading-relaxed">{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments</CardTitle>
              <CardDescription>
                {ticket.comments.length === 0
                  ? "No comments yet."
                  : `${ticket.comments.length} ${ticket.comments.length === 1 ? "comment" : "comments"}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.comments.map((comment) => (
                <div key={comment.id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {comment.authorName}
                      <span className="text-xs font-normal text-muted-foreground">
                        {ROLE_LABELS[comment.authorRole]}
                      </span>
                    </div>
                    <time className="text-xs text-muted-foreground" dateTime={comment.createdAt}>
                      {formatDateTime(comment.createdAt)}
                    </time>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{comment.body}</p>
                </div>
              ))}

              <Separator />
              <div className="space-y-2">
                <Textarea placeholder="Add a comment…" rows={3} disabled />
                <p className="text-xs text-muted-foreground">Commenting arrives in Module 2.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Requester</dt>
                <dd className="text-right font-medium">{ticket.requesterName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Assignee</dt>
                <dd className="text-right font-medium">{ticket.assigneeName ?? "Unassigned"}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="text-right">{formatDateTime(ticket.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Resolved</dt>
                <dd className="text-right">
                  {ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : "—"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
