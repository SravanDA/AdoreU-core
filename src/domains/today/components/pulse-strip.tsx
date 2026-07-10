"use client"

// AdoreU — Business Hero (Pulse Zone)
// Design: Apple × Linear. Minimal. Large type. One glance.
// Owner sees: greeting, health, bookings, revenue, capacity — in 3 seconds.
// Visual: A business pulse timeline. Real data. No decoration.

import { useMemo } from "react"
import type { PulseData, DayPhase } from "../types/owner-today.types"
import { cn } from "@/lib/utils"
import { useWorkspace } from "@/lib/workspace-context"

// ─── Helpers ────────────────────────────────────────────────────────────────

function getGreeting(name: string): string {
  const hour = new Date().getHours()
  const first = name.split(" ")[0]
  if (hour < 12) return `Good morning, ${first}`
  if (hour < 17) return `Good afternoon, ${first}`
  return `Good evening, ${first}`
}

function getHealthLabel(status: string): { label: string; color: string; glow: string } {
  switch (status) {
    case "healthy":
      return {
        label: "Healthy",
        color: "bg-[#4ADE80]",
        glow: "shadow-[0_0_8px_rgba(74,222,128,0.6)]",
      }
    case "attention":
      return {
        label: "Needs Attention",
        color: "bg-[#FBBF24]",
        glow: "shadow-[0_0_8px_rgba(251,191,36,0.6)]",
      }
    case "at_risk":
      return {
        label: "At Risk",
        color: "bg-[#F87171]",
        glow: "shadow-[0_0_8px_rgba(248,113,113,0.6)]",
      }
    default:
      return { label: "Active", color: "bg-white/40", glow: "" }
  }
}

// ─── Business Pulse Visual ───────────────────────────────────────────────────
// Shows the day as a timeline bar. Served = filled. Current = glowing dot.
// Future = dotted. Revenue pace shown as a thin accent line underneath.

function BusinessPulseVisual({
  served,
  total,
  revenueEarned,
  capacityRemaining,
  status,
}: {
  served: number
  total: number
  revenueEarned: number
  capacityRemaining: number
  status: string
}) {
  const totalSlots = Math.max(total, 1)
  const servedPct = Math.min(served / totalSlots, 1)
  const revenuePct = Math.min(
    revenueEarned / Math.max(revenueEarned + capacityRemaining, 1),
    1
  )

  const accentColor =
    status === "healthy" ? "#4ADE80" : status === "attention" ? "#FBBF24" : "#F87171"

  // Build slot indicators
  const slots = useMemo(() => {
    return Array.from({ length: Math.min(totalSlots, 20) }, (_, i) => {
      const slotFraction = i / Math.min(totalSlots, 20)
      if (slotFraction < servedPct) return "served"
      if (Math.abs(slotFraction - servedPct) < 0.06) return "current"
      return "upcoming"
    })
  }, [totalSlots, servedPct])

  return (
    <div className="w-full mt-6 space-y-2 select-none" aria-hidden="true">
      {/* Slot bar */}
      <div className="flex items-center gap-[3px] h-[6px]">
        {slots.map((state, i) => (
          <div
            key={i}
            className={cn(
              "flex-1 rounded-full transition-all duration-500",
              state === "served"
                ? "opacity-90"
                : state === "current"
                ? "opacity-100 animate-pulse"
                : "opacity-20"
            )}
            style={{
              background:
                state === "served"
                  ? accentColor
                  : state === "current"
                  ? "#ffffff"
                  : "rgba(255,255,255,0.4)",
              boxShadow:
                state === "current"
                  ? `0 0 6px ${accentColor}, 0 0 12px ${accentColor}`
                  : "none",
            }}
          />
        ))}
      </div>

      {/* Revenue pace bar */}
      <div className="relative h-[2px] bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-1000"
          style={{
            width: `${revenuePct * 100}%`,
            background: `linear-gradient(90deg, ${accentColor}60, ${accentColor})`,
          }}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between items-center pt-1">
        <span className="text-[10px] text-white/25 font-medium tracking-widest uppercase">
          Open
        </span>
        <span className="text-[10px] text-white/25 font-medium tracking-widest uppercase">
          Now
        </span>
        <span className="text-[10px] text-white/25 font-medium tracking-widest uppercase">
          Close
        </span>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function PulseStrip({ data, phase }: { data: PulseData; phase: DayPhase }) {
  const { user } = useWorkspace()
  const greeting = getGreeting(user.fullName)
  const health = getHealthLabel(data.status)

  const expectedRevenue = data.revenueEarned + data.capacityRemaining
  const capacityPct =
    data.scheduleTotal > 0
      ? Math.round((data.scheduleServed / data.scheduleTotal) * 100)
      : 0

  return (
    <div
      className="w-full relative overflow-hidden px-6 py-8 md:px-10 md:py-10 lg:px-12"
      aria-label="Business overview"
    >
      {/* Ambient glow — top center */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[180px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(255,255,255,0.03) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Greeting */}
        <h1 className="text-[28px] md:text-[36px] lg:text-[40px] font-semibold text-white tracking-[-0.02em] leading-[1.15] text-wrap-balance">
          {greeting}
        </h1>

        {/* Health status line */}
        <div className="flex items-center gap-2 mt-2">
          <div
            className={cn(
              "w-[7px] h-[7px] rounded-full shrink-0",
              health.color,
              health.glow
            )}
          />
          <span className="text-[13px] text-white/60 font-medium tracking-wide">
            Business Health ·{" "}
            <span
              className={cn(
                "font-semibold",
                data.status === "healthy"
                  ? "text-[#4ADE80]"
                  : data.status === "attention"
                  ? "text-[#FBBF24]"
                  : "text-[#F87171]"
              )}
            >
              {health.label}
            </span>
          </span>
          {data.statusReason && (
            <span className="text-[12px] text-white/30 hidden md:inline">
              · {data.statusReason}
            </span>
          )}
        </div>

        {/* Key stats row */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Stat
            value={data.scheduleTotal.toString()}
            label="bookings"
            emphasis={data.scheduleTotal > 0}
          />
          <Divider />
          <Stat
            value={`₹${expectedRevenue.toLocaleString("en-IN")}`}
            label="expected"
            emphasis={expectedRevenue > 0}
          />
          <Divider />
          <Stat
            value={`${capacityPct}%`}
            label="capacity"
            emphasis={capacityPct >= 70}
          />
          {data.nextGap && (
            <>
              <Divider />
              <Stat
                value={data.nextGap.time}
                label={`${data.nextGap.durationMinutes}m gap`}
                muted
              />
            </>
          )}
        </div>

        {/* Business Pulse Visual */}
        <BusinessPulseVisual
          served={data.scheduleServed}
          total={data.scheduleTotal}
          revenueEarned={data.revenueEarned}
          capacityRemaining={data.capacityRemaining}
          status={data.status}
        />
      </div>
    </div>
  )
}

function Stat({
  value,
  label,
  emphasis,
  muted,
}: {
  value: string
  label: string
  emphasis?: boolean
  muted?: boolean
}) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span
        className={cn(
          "font-semibold tracking-tight tabular-nums",
          muted
            ? "text-[16px] text-white/40"
            : emphasis
            ? "text-[20px] text-white"
            : "text-[20px] text-white/70"
        )}
      >
        {value}
      </span>
      <span className="text-[12px] text-white/30 font-medium uppercase tracking-wider">
        {label}
      </span>
    </div>
  )
}

function Divider() {
  return <span className="text-white/[0.12] text-[16px] select-none">·</span>
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function PulseSkeleton() {
  return (
    <div
      className="w-full px-6 py-8 md:px-10 md:py-10 lg:px-12"
      aria-hidden="true"
    >
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="adu-shimmer h-10 w-64 rounded-md" />
        <div className="adu-shimmer h-4 w-40 rounded-md" />
        <div className="flex gap-6 mt-3">
          <div className="adu-shimmer h-5 w-24 rounded-md" />
          <div className="adu-shimmer h-5 w-28 rounded-md" />
          <div className="adu-shimmer h-5 w-20 rounded-md" />
        </div>
        <div className="adu-shimmer h-2 w-full rounded-full mt-5" />
        <div className="adu-shimmer h-1 w-full rounded-full" />
      </div>
    </div>
  )
}
