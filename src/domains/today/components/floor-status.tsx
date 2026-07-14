"use client"

// AdoreU — Today's Next Appointments (Fresha 1:1)
// Design: "Today's next appointments" card — right column row 2.
// Shows live floor status: Running, Waiting, Next Up as appointment items.

import { useState } from "react"
import type {
  FloorData,
  DayPhase,
  FloorAppointment,
  FloorWaiting,
} from "../types/owner-today.types"
import { cn } from "@/lib/utils"
import { Clock } from "lucide-react"
import { useRouter } from "next/navigation"

function StatusDot({ color }: { color: string }) {
  return <div className={cn("w-2 h-2 rounded-full shrink-0", color)} />
}

function FlagBadge({ flag }: { flag: string }) {
  const styles: Record<string, string> = {
    vip: "bg-[#E8FF37]/15 text-[#E8FF37]",
    birthday: "bg-purple-500/15 text-purple-400",
    first_timer: "bg-blue-500/15 text-blue-400",
  }
  const labels: Record<string, string> = { vip: "VIP", birthday: "B-Day", first_timer: "New" }
  return (
    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded", styles[flag] || "bg-adu-surface0 text-adu-text-secondary")}>
      {labels[flag] || flag}
    </span>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function FloorStatus({ data, phase }: { data: FloorData; phase: DayPhase }) {
  const router = useRouter()
  if (phase === "closing") return null

  // Combine all appointments into a single list with status labels
  const allItems: { id: string; name: string; staff: string; time?: string; status: string; statusColor: string; detail: string; flags: string[] }[] = [
    ...data.inService.map(apt => ({
      id: apt.id || `in-${apt.customerName}`,
      name: apt.customerName,
      staff: apt.staffName || "",
      time: apt.time,
      status: "In Service",
      statusColor: "bg-[#4ADE80]",
      detail: apt.elapsedMinutes !== undefined && apt.totalMinutes ? `${apt.elapsedMinutes}/${apt.totalMinutes}min` : apt.serviceName || "",
      flags: apt.flags || [],
    })),
    ...data.waiting.map(w => ({
      id: w.id || `wait-${w.customerName}`,
      name: w.customerName,
      staff: w.assignedStaff || "",
      time: undefined as string | undefined,
      status: w.waitingMinutes > 15 ? "Late" : "Waiting",
      statusColor: w.waitingMinutes > 15 ? "bg-[#F87171]" : "bg-[#FBBF24]",
      detail: `${w.waitingMinutes}min wait`,
      flags: w.flags || [],
    })),
    ...data.nextUp.map(apt => ({
      id: apt.id || `next-${apt.customerName}`,
      name: apt.customerName,
      staff: apt.staffName || "",
      time: apt.time,
      status: "Next Up",
      statusColor: "bg-adu-surface0",
      detail: apt.serviceName || "",
      flags: apt.flags || [],
    })),
  ]

  return (
    <div
      className="rounded-2xl border border-adu-border p-6"
      aria-label="Today's next appointments"
    >
      <h2 className="text-heading text-adu-text">Today&apos;s next appointments</h2>
      <p className="text-caption2 text-adu-text-secondary mt-0.5">Live floor status</p>

      <div className="mt-5 space-y-0">
        {allItems.length === 0 ? (
          <p className="text-body2 text-adu-text-secondary py-8 text-center">No live operations</p>
        ) : (
          allItems.map((item, i) => (
            <div
              key={item.id}
              onClick={() => router.push('/calendar?date=today')}
              className={cn(
                "flex items-center gap-3 py-3 group cursor-pointer transition-colors duration-200 hover:bg-adu-surface-hover px-2 -mx-2 rounded-lg",
                i < allItems.length - 1 && "border-b border-adu-border"
              )}
            >
              <StatusDot color={item.statusColor} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-subtitle2 text-adu-text truncate group-hover:text-adu-text transition-colors">{item.name}</span>
                  {item.flags.map(f => <FlagBadge key={f} flag={f} />)}
                </div>
                <p className="text-caption2 text-adu-text-secondary mt-0.5 group-hover:text-adu-text-secondary transition-colors">
                  {item.staff}{item.detail ? ` · ${item.detail}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="text-caption2 text-adu-text-secondary group-hover:text-adu-text transition-colors">{item.status}</span>
                {item.time && (
                  <p className="text-caption2 text-adu-text-secondary group-hover:text-adu-text-secondary transition-colors">{item.time}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Staff Summary Footer */}
      {data.staff.length > 0 && (
        <div className="mt-4 pt-4 border-t border-adu-border flex items-center justify-between">
          <span className="text-caption2 text-adu-text-secondary">Staff on floor</span>
          <div className="flex items-center gap-3 text-caption2">
            <span className="text-[#4ADE80]">{data.staff.filter(s => s.status === "ready").length} Ready</span>
            <span className="text-adu-text-secondary">{data.staff.filter(s => s.status === "in_service").length} Busy</span>
            {data.staff.filter(s => s.status === "break").length > 0 && (
              <span className="text-[#FBBF24]">{data.staff.filter(s => s.status === "break").length} Break</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function FloorSkeleton() {
  return (
    <div className="rounded-2xl border border-adu-border p-6" aria-hidden="true">
      <div className="adu-shimmer h-6 w-52 rounded-md" />
      <div className="adu-shimmer h-4 w-24 rounded-md mt-1" />
      <div className="space-y-3 mt-5">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-3">
            <div className="adu-shimmer w-2 h-2 rounded-full" />
            <div className="flex-1 space-y-1">
              <div className="adu-shimmer h-4 w-28 rounded-md" />
              <div className="adu-shimmer h-3 w-36 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function FloorEmpty() {
  return (
    <div className="rounded-2xl border border-adu-border p-6">
      <h2 className="text-heading text-adu-text">Today&apos;s next appointments</h2>
      <p className="text-caption2 text-adu-text-secondary mt-0.5">Live floor status</p>
      <p className="text-body2 text-adu-text-secondary py-8 text-center mt-4">No live operations currently</p>
    </div>
  )
}
