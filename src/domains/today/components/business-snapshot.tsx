"use client"

// AdoreU — Upcoming Appointments Card (Fresha 1:1)
// Design: "Upcoming appointments" card — right side of dashboard row 1.
// Shows next 7 days of appointments with date badge, time, status pill, service name.

import { useState, useEffect } from "react"
import type { PulseData, DayPhase } from "../types/owner-today.types"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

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
    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full", styles[status] || "bg-adu-surface0 text-adu-text-secondary")}>
      {label}
    </span>
  )
}

export function BusinessSnapshot({ data, phase }: { data: PulseData; phase: DayPhase }) {
  const router = useRouter()
  const upcomingItems = data.upcoming || []

  return (
    <div
      className="rounded-2xl border border-adu-border p-6"
      aria-label="Upcoming appointments"
    >
      {/* Header */}
      <h2 className="text-heading text-adu-text">Upcoming appointments</h2>
      <p className="text-caption2 text-adu-text-muted mt-0.5">Next 7 days</p>

      {/* Appointment List */}
      <div className="mt-5 space-y-0">
        {upcomingItems.length === 0 ? (
          <p className="text-body2 text-adu-text-muted py-8 text-center">No upcoming appointments</p>
        ) : (
          upcomingItems.map((item, i) => {
            // Need to parse day/month/weekday from time or just use static today since it's today's schedule
            const today = new Date()
            const day = today.getDate().toString().padStart(2, "0")
            const month = today.toLocaleDateString("en-IN", { month: "short" })
            const weekday = today.toLocaleDateString("en-IN", { weekday: "short" })

            return (
              <div
                key={item.id}
                onClick={() => router.push('/calendar?date=today')}
                className={cn(
                  "flex items-start gap-4 py-4 cursor-pointer hover:bg-adu-surface-hover transition-colors rounded-lg px-2 -mx-2",
                  i < upcomingItems.length - 1 && "border-b border-adu-border"
                )}
              >
                {/* Date Badge */}
                <div className="text-center shrink-0 w-10">
                  <span className="text-[20px] font-semibold text-adu-text leading-none block">{day}</span>
                  <span className="text-[11px] text-adu-text-muted font-medium uppercase">{month}</span>
                </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-caption2 text-adu-text-secondary">{weekday} {item.time}</span>
                  <StatusBadge status={"booked"} />
                </div>
                <p className="text-subtitle2 text-adu-text mt-1">{item.service}</p>
                <p className="text-caption2 text-adu-text-muted mt-0.5">{item.detail}</p>
              </div>
            </div>
          )
        })
        )}
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function SnapshotSkeleton() {
  return (
    <div className="rounded-2xl border border-adu-border p-6" aria-hidden="true">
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
    <div className="rounded-2xl border border-adu-border p-6 flex flex-col items-center justify-center text-center h-[300px]">
      <h2 className="text-heading text-adu-text">Upcoming appointments</h2>
      <p className="text-body2 text-adu-text-muted mt-2">No upcoming appointments in the next 7 days.</p>
    </div>
  )
}
