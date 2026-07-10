"use client"

// AdoreU — Opportunities (Moments Zone)
// Design: Compact list of max 3 high-impact opportunities today.
// Replaces the old horizontal timeline stream.

import { useState } from "react"
import type { MomentsData, DayPhase, MomentAction, MomentPerson } from "../types/owner-today.types"
import { recordActionIntentAction, confirmPreparationAction, addBirthdayNoteAction, recordWelcomeSentAction } from "../actions/owner-today.actions"
import { cn } from "@/lib/utils"
import { Loader2, ArrowRight, Zap } from "lucide-react"

// ─── Opportunity Card ────────────────────────────────────────────────────────

function OpportunityCard({
  icon,
  iconColor,
  title,
  subtitle,
  impact,
  primaryAction,
}: {
  icon: string
  iconColor: string
  title: string
  subtitle: string
  impact?: string
  primaryAction: {
    label: string
    onClick: () => Promise<void>
  }
}) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [isDone, setIsDone] = useState(false)

  const handleAction = async () => {
    setIsExecuting(true)
    try {
      await primaryAction.onClick()
      setIsDone(true)
    } finally {
      setIsExecuting(false)
    }
  }

  if (isDone) return null

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3 border-b border-white/[0.04] last:border-0 group">
      <div className="flex items-start gap-3">
        {/* Left edge indicator dot */}
        <div
          className="w-[3px] h-[30px] rounded-r-full shrink-0 mt-0.5"
          style={{ backgroundColor: iconColor }}
        />
        <div>
          <h3 className="text-[14px] font-medium text-white/90 leading-tight">
            {title}
          </h3>
          <p className="text-[12px] text-white/50 mt-1 leading-snug max-w-md">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 pl-4 md:pl-0 self-start md:self-auto shrink-0">
        {impact && (
          <span className="text-[12px] font-semibold text-[#4ADE80] tabular-nums hidden sm:inline-block">
            {impact}
          </span>
        )}
        <button
          onClick={handleAction}
          disabled={isExecuting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium bg-white/[0.04] hover:bg-white/[0.08] text-white/80 transition-colors disabled:opacity-50"
        >
          {isExecuting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              {primaryAction.label}
              <ArrowRight className="w-3.5 h-3.5 opacity-50" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function MomentsStream({ data, phase }: { data: MomentsData; phase: DayPhase }) {
  if (data.people.length === 0 && data.actions.length === 0) {
    return <MomentsEmpty />
  }

  // Flatten people and actions into a single array
  const allOpportunities = [
    ...data.people.filter(p => !p.isConfirmed).map((p) => ({
      type: "person" as const,
      id: p.id,
      item: p,
      // Sort priority for people: VIPs first, then by time (hacky sort weight)
      sortWeight: p.type === "vip" ? 1000 : 500,
    })),
    ...data.actions.map((a) => ({
      type: "action" as const,
      id: a.id,
      item: a,
      // Sort priority for actions: use Annual Revenue impact
      sortWeight: a.impact.customerAnnualRevenue,
    })),
  ]

  // Sort by weight descending, cap at 3
  const topThree = allOpportunities
    .sort((a, b) => b.sortWeight - a.sortWeight)
    .slice(0, 3)

  if (topThree.length === 0) return <MomentsEmpty />

  return (
    <div
      className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12"
      aria-label="Opportunities"
    >
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-4">
        Opportunities
      </p>

      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl px-4 py-2 md:px-6">
        {topThree.map(({ type, id, item }) => {
          
          if (type === "person") {
            const p = item as MomentPerson
            const color = p.type === "vip" ? "#E8FF37" : p.type === "birthday" ? "#A855F7" : "#3B82F6"
            const label = p.type === "vip" ? "VIP" : p.type === "birthday" ? "Birthday" : "New"
            
            return (
              <OpportunityCard
                key={`p-${id}`}
                icon={label}
                iconColor={color}
                title={`${label}: ${p.personName} at ${p.time || "Today"}`}
                subtitle={p.detail || "Make sure they have an amazing experience."}
                primaryAction={{
                  label: p.type === "birthday" ? "Add Note" : p.type === "first_timer" ? "Send Welcome" : "Confirm Prep",
                  onClick: async () => {
                    if (p.type === "birthday") await addBirthdayNoteAction(p.id, "Happy Birthday!")
                    else if (p.type === "first_timer") await recordWelcomeSentAction(p.id)
                    else await confirmPreparationAction(p.id)
                  }
                }}
              />
            )
          }

          if (type === "action") {
            const a = item as MomentAction
            return (
              <OpportunityCard
                key={`a-${id}`}
                icon="Zap"
                iconColor="#FBBF24"
                title={a.title}
                subtitle={a.impact.whyNow}
                impact={`₹${a.impact.customerAnnualRevenue.toLocaleString("en-IN")}`}
                primaryAction={{
                  label: a.cta.label,
                  onClick: async () => {
                    await recordActionIntentAction(
                      a.id,
                      a.preparedExecution.type === "whatsapp" ? "whatsapp_initiated" : "call_initiated",
                      a.cta.customerId
                    )
                  }
                }}
              />
            )
          }

          return null
        })}
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function MomentsSkeleton() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12" aria-hidden="true">
      <div className="adu-shimmer h-3 w-28 rounded mb-4" />
      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl p-4 md:p-6 space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
            <div className="flex gap-3">
              <div className="adu-shimmer h-8 w-1 rounded-full" />
              <div className="space-y-2">
                <div className="adu-shimmer h-4 w-40 rounded" />
                <div className="adu-shimmer h-3 w-64 rounded" />
              </div>
            </div>
            <div className="adu-shimmer h-8 w-24 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function MomentsEmpty() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12">
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-4">
        Opportunities
      </p>
      <div className="bg-white/[0.015] border border-white/[0.05] rounded-xl p-6 text-center">
        <p className="text-[13px] text-white/40">No immediate opportunities detected.</p>
      </div>
    </div>
  )
}
