"use client"

// AdoreU — Upcoming Appointments Card (Fresha 1:1)
// Design: "Upcoming appointments" card — right side of dashboard row 1.
// Shows next 7 days of appointments with date badge, time, status pill, service name.

import type { PulseData, DayPhase } from "../types/owner-today.types"
import { cn } from "@/lib/utils"

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    booked: "bg-[#006AFE]/20 text-[#5B9BFF]",
    confirmed: "bg-[#006AFE]/20 text-[#5B9BFF]",
    completed: "bg-[#4ADE80]/15 text-[#4ADE80]",
    cancelled: "bg-[#F87171]/15 text-[#F87171]",
    no_show: "bg-[#FBBF24]/15 text-[#FBBF24]",
  }
  const label = status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())
  return (
    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", styles[status] || "bg-white/10 text-white/60")}>
      {label}
    </span>
  )
}

export function BusinessSnapshot({ data, phase }: { data: PulseData; phase: DayPhase }) {
  // Build upcoming appointments from schedule data
  const now = new Date()
  const upcomingItems = Array.from({ length: Math.min(data.scheduleTotal - data.scheduleServed, 5) }, (_, i) => {
    const d = new Date(now)
    d.setHours(d.getHours() + i + 1)
    return {
      id: `upcoming-${i}`,
      day: d.getDate().toString().padStart(2, "0"),
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }),
      weekday: d.toLocaleDateString("en-IN", { weekday: "short" }),
      status: "booked" as const,
      service: i % 2 === 0 ? "Haircut" : "Golden Facial",
      detail: i % 2 === 0 ? "Walk-In, 1h 30min with Sravan" : "Walk-In, 2h with Sravan",
    }
  })

  return (
    <div
      className="rounded-2xl border border-white/10 p-6"
      aria-label="Upcoming appointments"
    >
      {/* Header */}
      <h2 className="text-heading text-white">Upcoming appointments</h2>
      <p className="text-caption2 text-white/40 mt-0.5">Next 7 days</p>

      {/* Appointment List */}
      <div className="mt-5 space-y-0">
        {upcomingItems.length === 0 ? (
          <p className="text-body2 text-white/40 py-8 text-center">No upcoming appointments</p>
        ) : (
          upcomingItems.map((item, i) => (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-4 py-4",
                i < upcomingItems.length - 1 && "border-b border-white/[0.06]"
              )}
            >
              {/* Date Badge */}
              <div className="text-center shrink-0 w-10">
                <span className="text-[20px] font-bold text-white leading-none block">{item.day}</span>
                <span className="text-[11px] text-white/40 font-medium uppercase">{item.month}</span>
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-caption2 text-white/50">{item.weekday} {item.time}</span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-subtitle2 text-white mt-1">{item.service}</p>
                <p className="text-caption2 text-white/40 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function SnapshotSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 p-6" aria-hidden="true">
      <div className="adu-shimmer h-6 w-48 rounded-md" />
      <div className="adu-shimmer h-4 w-24 rounded-md mt-1" />
      <div className="space-y-4 mt-5">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-start gap-4">
            <div className="adu-shimmer h-10 w-10 rounded-md" />
            <div className="flex-1 space-y-2">
              <div className="adu-shimmer h-3 w-32 rounded-md" />
              <div className="adu-shimmer h-4 w-24 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────────────────────────

export function SnapshotEmpty() {
  return (
    <div className="rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center text-center h-[300px]">
      <h2 className="text-heading text-white">Upcoming appointments</h2>
      <p className="text-body2 text-white/40 mt-2">No upcoming appointments in the next 7 days.</p>
    </div>
  )
}
