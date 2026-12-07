"use client";

import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type Status } from "@/lib/domain";

const STATUS_VARIANTS: Record<Status, "default" | "secondary" | "outline" | "destructive"> = {
  open: "default",
  in_progress: "secondary",
  resolved: "outline",
  closed: "outline",
};

export function StatusBadge({ status }: { status: Status }) {
  return <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>;
}
