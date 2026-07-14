// AdoreU — StatusBadge Component (Fresha 2.0)
// Design: Reusable status pill component matching Fresha's appointment status badges.
// Variants: booked (blue), completed (green), cancelled (red), no-show (amber), in-progress (purple)

import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  booked: { label: "Booked", className: "text-adu-zoom bg-adu-zoom/10 border-adu-zoom/20" },
  confirmed: { label: "Confirmed", className: "text-adu-fluff bg-adu-fluff/10 border-adu-fluff/20" },
  checked_in: { label: "Checked In", className: "text-adu-meeting bg-adu-meeting/10 border-adu-meeting/20" },
  in_service: { label: "In Service", className: "text-adu-poison bg-adu-poison/10 border-adu-poison/20" },
  completed: { label: "Completed", className: "text-adu-busy bg-adu-busy/10 border-adu-busy/20" },
  cancelled: { label: "Cancelled", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  no_show: { label: "No Show", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  // Invoice statuses
  paid: { label: "Completed", className: "text-adu-busy bg-adu-busy/10 border-adu-busy/20" },
  refunded: { label: "Refunded", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  voided: { label: "Voided", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  draft: { label: "Draft", className: "text-adu-text-muted bg-adu-surface border-adu-border" },
  unpaid: { label: "Unpaid", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  partially_paid: { label: "Partial", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  // Team statuses
  active: { label: "Active", className: "text-adu-positive bg-adu-positive/5 border-adu-border/20 shadow-[0_0_10px_rgba(74,222,128,0.05)]" },
  inactive: { label: "Inactive", className: "text-adu-text-muted bg-adu-surface border-adu-border" },
  // Generic
  pending: { label: "Pending", className: "text-adu-giraffe bg-adu-giraffe/10 border-adu-giraffe/20" },
  approved: { label: "Approved", className: "text-adu-fluff bg-adu-fluff/10 border-adu-fluff/20" },
}

interface StatusBadgeProps {
  status: string
  label?: string
  size?: "sm" | "md"
  className?: string
}

export function StatusBadge({ status, label, size = "sm", className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || {
    label: status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    className: "text-adu-text-muted bg-adu-surface border-adu-border",
  }

  const displayLabel = label || config.label

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium border rounded-full",
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1",
        config.className,
        className
      )}
    >
      {displayLabel}
    </span>
  )
}
