"use client"

// AdoreU — Appointments Activity (Fresha 1:1)
// Design: "Appointments activity" list — each item has date badge, full datetime,
// status pill (Booked/Completed), service name, client info + duration + staff.
// Keeps same data contract (MomentsData) but displays as activity feed.

import { useState } from "react"
import type { MomentsData, DayPhase, MomentAction, MomentPerson } from "../types/owner-today.types"
import { recordActionIntentAction, confirmPreparationAction, addBirthdayNoteAction, recordWelcomeSentAction } from "../actions/owner-today.actions"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    booked: "bg-[#006AFE]/20 text-[#5B9BFF]",
    confirmed: "bg-[#006AFE]/20 text-[#5B9BFF]",
    completed: "bg-[#4ADE80]/15 text-[#4ADE80]",
    cancelled: "bg-[#F87171]/15 text-[#F87171]",
    vip: "bg-[#8EACF4]/15 text-[#8EACF4]",
    birthday: "bg-[#A855F7]/15 text-[#A855F7]",
    first_timer: "bg-[#3B82F6]/15 text-[#3B82F6]",
    action: "bg-[#FBBF24]/15 text-[#FBBF24]",
  }
  const label = status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())
  return (
    <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap", styles[status] || "bg-adu-surface0 text-adu-text-secondary")}>
      {label}
    </span>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function MomentsStream({ data, phase }: { data: MomentsData; phase: DayPhase }) {
  const router = useRouter()
  if (data.people.length === 0 && data.actions.length === 0) {
    return <MomentsEmpty />
  }

  const now = new Date()

  // Build activity items from people and actions
  const activities = [
    ...data.people.filter(p => !p.isConfirmed).map((p, i) => ({
      id: `p-${p.id}`,
      day: now.getDate().toString().padStart(2, "0"),
      month: now.toLocaleDateString("en-IN", { month: "short" }),
      datetime: p.time || now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      status: p.type,
      title: p.personName,
      detail: p.detail || "Upcoming appointment",
      sortWeight: p.type === "vip" ? 1000 : 500,
    })),
    ...data.actions.map((a) => ({
      id: `a-${a.id}`,
      day: now.getDate().toString().padStart(2, "0"),
      month: now.toLocaleDateString("en-IN", { month: "short" }),
      datetime: now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      status: "action",
      title: a.title,
      detail: a.impact.whyNow,
      sortWeight: a.impact.customerAnnualRevenue,
    })),
  ].sort((a, b) => b.sortWeight - a.sortWeight)

  return (
    <div
      className="rounded-2xl border border-adu-border p-6"
      aria-label="Appointments activity"
    >
      <h2 className="text-heading text-adu-text">Appointments activity</h2>
      <p className="text-caption2 text-adu-text-muted mt-0.5">Recent activity</p>

      <div className="mt-5 space-y-0">
        {activities.map((item, i) => (
          <div
            key={item.id}
            onClick={() => router.push('/calendar?date=today')}
            className={cn(
              "flex items-start gap-4 py-4 cursor-pointer hover:bg-adu-surface-hover transition-colors rounded-lg px-2 -mx-2",
              i < activities.length - 1 && "border-b border-adu-border"
            )}
          >
            {/* Date Badge */}
            <div className="text-center shrink-0 w-10">
              <span className="text-[20px] font-semibold text-adu-text leading-none block">{item.day}</span>
              <span className="text-[11px] text-adu-text-muted font-medium uppercase">{item.month}</span>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-caption2 text-adu-text-secondary">{item.datetime}</span>
                <StatusBadge status={item.status} />
              </div>
              <p className="text-subtitle2 text-adu-text mt-1">{item.title}</p>
              <p className="text-caption2 text-adu-text-muted mt-0.5">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function MomentsSkeleton() {
  return (
    <div className="rounded-2xl border border-adu-border p-6" aria-hidden="true">
      <div className="adu-shimmer h-6 w-40 rounded-md" />
      <div className="adu-shimmer h-4 w-24 rounded-md mt-1" />
      <div className="space-y-4 mt-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-start gap-4">
            <div className="adu-shimmer h-10 w-10 rounded-md" />
            <div className="flex-1 space-y-2">
              <div className="adu-shimmer h-3 w-40 rounded-md" />
              <div className="adu-shimmer h-4 w-32 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function MomentsEmpty() {
  return (
    <div className="rounded-2xl border border-adu-border p-6">
      <h2 className="text-heading text-adu-text">Appointments activity</h2>
      <p className="text-caption2 text-adu-text-muted mt-0.5">Recent activity</p>
      <p className="text-body2 text-adu-text-muted py-8 text-center mt-4">No recent activity</p>
    </div>
  )
}
