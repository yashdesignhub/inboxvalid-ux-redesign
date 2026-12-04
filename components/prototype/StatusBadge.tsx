"use client";

import { STATUS_META } from "@/lib/inboxvalid-semantics";
import { VerificationStatus } from "@/lib/inboxvalid-types";

interface StatusBadgeProps {
  status: VerificationStatus;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap ${padding} ${meta.badgeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
