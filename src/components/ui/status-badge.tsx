// AdoreU — StatusBadge Component (Fresha 2.0)
// Design: Reusable status pill component matching Fresha's appointment status badges.
// Variants: booked (blue), completed (green), cancelled (red), no-show (amber), in-progress (purple)

import { cn } from "@/lib/utils"

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  booked: { label: "Booked", className: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
  confirmed: { label: "Confirmed", className: "text-blue-400 bg-blue-400/10 border-blue-400/20" },
  checked_in: { label: "Checked In", className: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
  in_service: { label: "In Service", className: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
  completed: { label: "Completed", className: "text-green-400 bg-green-400/10 border-green-400/20" },
  cancelled: { label: "Cancelled", className: "text-red-400 bg-red-400/10 border-red-400/20" },
  no_show: { label: "No Show", className: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  // Invoice statuses
  paid: { label: "Completed", className: "text-green-400 bg-green-400/10 border-green-400/20" },
  refunded: { label: "Refunded", className: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  voided: { label: "Voided", className: "text-red-400 bg-red-400/10 border-red-400/20" },
  draft: { label: "Draft", className: "text-adu-text-muted bg-white/[0.04] border-white/15" },
  unpaid: { label: "Unpaid", className: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  partially_paid: { label: "Partial", className: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  // Team statuses
  active: { label: "Active", className: "text-[#4ADE80] bg-[#4ADE80]/5 border border-[#4ADE80]/20 shadow-[0_0_10px_rgba(74,222,128,0.05)]" },
  inactive: { label: "Inactive", className: "text-adu-text-muted bg-white/[0.04] border-white/15" },
  // Generic
  pending: { label: "Pending", className: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  approved: { label: "Approved", className: "text-green-400 bg-green-400/10 border-green-400/20" },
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
    className: "text-adu-text-muted bg-white/[0.04] border-white/15",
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
