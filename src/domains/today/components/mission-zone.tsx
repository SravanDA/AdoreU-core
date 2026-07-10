"use client"

// AdoreU — Today's Mission (Mission Zone)
// Design: One card. One action. Highest ROI. No compromise.
// Rule: Never multiple. Never a list. One recommendation.
// CTA maps to PreparedExecutionSheet (existing, untouched).

import { useState, useRef, useCallback } from "react"
import type { MissionData, OneThingAction, DayPhase } from "../types/owner-today.types"
import { PreparedExecutionSheet } from "./prepared-execution-sheet"
import { dismissActionAction, snoozeActionAction } from "../actions/owner-today.actions"
import { cn } from "@/lib/utils"
import { ChevronRight, Clock, X, HelpCircle, Zap } from "lucide-react"

// ─── One Thing Card ───────────────────────────────────────────────────────────

function OneThingCard({ action }: { action: OneThingAction }) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [showContext, setShowContext] = useState(false)
  const [actionState, setActionState] = useState<
    "visible" | "snoozing" | "snoozed" | "dismissing" | "dismissed"
  >("visible")
  const undoTimer = useRef<NodeJS.Timeout | null>(null)

  const urgencyColor = {
    critical: "bg-[#F87171]",
    high: "bg-[#FBBF24]",
    medium: "bg-white/30",
  }[action.urgencyLevel]

  const handleSnooze = useCallback(async () => {
    if (!action.snoozeable) return
    setActionState("snoozing")
    undoTimer.current = setTimeout(async () => {
      setActionState("snoozed")
      await snoozeActionAction(action.id)
    }, 5000)
  }, [action.id, action.snoozeable])

  const handleUndoSnooze = useCallback(() => {
    if (undoTimer.current) clearTimeout(undoTimer.current)
    setActionState("visible")
  }, [])

  const handleDismiss = useCallback(async () => {
    setActionState("dismissing")
    undoTimer.current = setTimeout(async () => {
      setActionState("dismissed")
      await dismissActionAction(action.id, "NOT_NOW")
    }, 5000)
  }, [action.id])

  const handleUndoDismiss = useCallback(() => {
    if (undoTimer.current) clearTimeout(undoTimer.current)
    setActionState("visible")
  }, [])

  // Undo window states
  if (actionState === "snoozing") {
    return (
      <UndoToast
        message="Snoozed for 2 hours"
        onUndo={handleUndoSnooze}
        accentColor="#FBBF24"
      />
    )
  }
  if (actionState === "dismissing") {
    return (
      <UndoToast
        message="Dismissed for today"
        onUndo={handleUndoDismiss}
        accentColor="#888"
      />
    )
  }
  if (actionState === "snoozed" || actionState === "dismissed") {
    return null
  }

  return (
    <>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 md:p-6 transition-all duration-300",
          action.urgencyLevel === "critical" && "border-[#F87171]/20 bg-[#F87171]/[0.03]"
        )}
      >
        {/* Urgency indicator — left edge dot */}
        <div
          className={cn(
            "absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[40%] rounded-r-full",
            urgencyColor
          )}
          style={{
            boxShadow:
              action.urgencyLevel === "critical"
                ? "0 0 8px rgba(248,113,113,0.5)"
                : action.urgencyLevel === "high"
                ? "0 0 8px rgba(251,191,36,0.4)"
                : "none",
          }}
        />

        <div className="pl-3">
          {/* Headline */}
          <h2 className="text-[18px] md:text-[20px] font-semibold text-white tracking-tight leading-snug text-wrap-balance">
            {action.headline}
          </h2>

          {/* Context (why?) — collapsed by default */}
          <div
            className={cn(
              "overflow-hidden transition-all duration-300 ease-out-quart",
              showContext ? "max-h-40 mt-3 opacity-100" : "max-h-0 opacity-0"
            )}
          >
            <p className="text-[14px] text-white/55 leading-relaxed">
              {action.impact.whyNow || action.context}
            </p>
          </div>

          {/* Impact row */}
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            {action.impact.customerAnnualRevenue > 0 && (
              <span className="text-[13px] font-semibold text-white/80 tabular-nums">
                ₹{action.impact.customerAnnualRevenue.toLocaleString("en-IN")}
              </span>
            )}
            {action.impact.confidencePercent > 0 && (
              <span className="text-[12px] text-white/35 font-medium">
                {action.impact.confidencePercent}% confidence
              </span>
            )}
            <span className="flex items-center gap-1 text-[12px] text-white/25 font-medium">
              <Zap className="w-3 h-3" />
              {action.impact.effortMinutes}m effort
            </span>
          </div>

          {/* Primary CTA + secondary micro-actions */}
          <div className="flex items-center justify-between mt-5 flex-wrap gap-3">
            {/* Primary */}
            <button
              onClick={() => setSheetOpen(true)}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-all duration-150 active:scale-[0.98]",
                action.urgencyLevel === "critical"
                  ? "bg-[#F87171] text-black hover:bg-[#ef4444]"
                  : "bg-white text-black hover:bg-white/90"
              )}
            >
              {action.primaryCta.label}
              <ChevronRight className="w-4 h-4 opacity-60" />
            </button>

            {/* Secondary micro-actions */}
            <div className="flex items-center gap-1">
              <MicroAction
                icon={<HelpCircle className="w-3.5 h-3.5" />}
                label="Explain"
                onClick={() => setShowContext((v) => !v)}
                active={showContext}
              />
              {action.snoozeable && (
                <MicroAction
                  icon={<Clock className="w-3.5 h-3.5" />}
                  label="Snooze"
                  onClick={handleSnooze}
                />
              )}
              <MicroAction
                icon={<X className="w-3.5 h-3.5" />}
                label="Dismiss"
                onClick={handleDismiss}
              />
            </div>
          </div>
        </div>
      </div>

      <PreparedExecutionSheet
        action={action}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  )
}

function MicroAction({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150",
        active
          ? "text-white/80 bg-white/[0.08]"
          : "text-white/30 hover:text-white/60 hover:bg-white/[0.05]"
      )}
    >
      {icon}
      {label}
    </button>
  )
}

function UndoToast({
  message,
  onUndo,
  accentColor,
}: {
  message: string
  onUndo: () => void
  accentColor: string
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4 rounded-xl border border-white/[0.06] bg-white/[0.02]">
      <span className="text-[13px] text-white/50">{message}</span>
      <button
        onClick={onUndo}
        className="text-[13px] font-semibold underline underline-offset-2 transition-colors hover:no-underline"
        style={{ color: accentColor }}
      >
        Undo
      </button>
    </div>
  )
}

// ─── All Clear State ─────────────────────────────────────────────────────────

function AllClear({ brief }: { brief: string }) {
  return (
    <div className="flex items-start gap-4 px-5 py-5 rounded-xl border border-white/[0.04] bg-white/[0.01]">
      <div className="w-8 h-8 rounded-full bg-[#4ADE80]/10 flex items-center justify-center shrink-0 mt-0.5">
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 7L5.5 10.5L12 3.5"
            stroke="#4ADE80"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div>
        <p className="text-[15px] font-medium text-white/80">You're all caught up</p>
        <p className="text-[13px] text-white/40 mt-0.5 leading-relaxed">{brief}</p>
      </div>
    </div>
  )
}

// ─── Main Export ─────────────────────────────────────────────────────────────

export function MissionZone({ data, phase }: { data: MissionData; phase: DayPhase }) {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12">
      {/* Section label */}
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-3">
        Today's Mission
      </p>

      {data.oneThing ? (
        <OneThingCard action={data.oneThing} />
      ) : (
        <AllClear brief={data.brief ?? "Nothing pressing right now. Keep going."} />
      )}
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function MissionSkeleton() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12" aria-hidden="true">
      <div className="adu-shimmer h-3 w-24 rounded mb-3" />
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 md:p-6 space-y-3">
        <div className="adu-shimmer h-6 w-3/4 rounded" />
        <div className="adu-shimmer h-4 w-1/2 rounded" />
        <div className="flex gap-4 mt-2">
          <div className="adu-shimmer h-5 w-20 rounded" />
          <div className="adu-shimmer h-5 w-16 rounded" />
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="adu-shimmer h-9 w-32 rounded-lg" />
          <div className="flex gap-1">
            <div className="adu-shimmer h-7 w-16 rounded-md" />
            <div className="adu-shimmer h-7 w-16 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function MissionEmpty() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12">
      <AllClear brief="Check back soon — we're computing your priorities." />
    </div>
  )
}
