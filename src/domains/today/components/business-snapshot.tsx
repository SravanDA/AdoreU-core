"use client"

// AdoreU — Business Snapshot (Snapshot Zone)
// Design: Compact horizontal tiles. Operational clarity. Real data.
// Consumes: PulseData (same API as Business Hero — cached, no extra fetch)
// Questions answered: Are we pacing? What's left? Is there a gap to fill?

import type { PulseData, DayPhase } from "../types/owner-today.types"
import { cn } from "@/lib/utils"

// ─── Arc Gauge ───────────────────────────────────────────────────────────────
// A circular arc showing 0–100% fill. No labels. Just the visual.

function ArcGauge({
  pct,
  color,
  size = 52,
  strokeWidth = 5,
}: {
  pct: number
  color: string
  size?: number
  strokeWidth?: number
}) {
  const r = (size - strokeWidth * 2) / 2
  const cx = size / 2
  const cy = size / 2
  const circumference = 2 * Math.PI * r
  const arc = circumference * 0.75 // 270° arc
  const filled = arc * Math.min(pct, 1)
  const rotation = -225 // start at bottom-left

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Track */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={strokeWidth}
        strokeDasharray={`${arc} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} ${cx} ${cy})`}
      />
      {/* Fill */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${filled} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} ${cx} ${cy})`}
        style={{
          filter: `drop-shadow(0 0 4px ${color}60)`,
          transition: "stroke-dasharray 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />
    </svg>
  )
}

// ─── Tile ────────────────────────────────────────────────────────────────────

function SnapshotTile({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 px-5 py-4 rounded-xl border border-white/[0.05] bg-white/[0.015] min-w-[130px]",
        className
      )}
    >
      <span className="text-[10px] text-white/30 font-semibold uppercase tracking-[0.15em]">
        {title}
      </span>
      {children}
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function BusinessSnapshot({ data, phase }: { data: PulseData; phase: DayPhase }) {
  const totalExpected = data.revenueEarned + data.capacityRemaining
  const revenuePct = totalExpected > 0 ? data.revenueEarned / totalExpected : 0
  const capacityPct =
    data.scheduleTotal > 0 ? data.scheduleServed / data.scheduleTotal : 0

  const revenueColor =
    revenuePct >= 0.7 ? "#4ADE80" : revenuePct >= 0.4 ? "#FBBF24" : "#F87171"
  const capacityColor =
    capacityPct >= 0.7 ? "#4ADE80" : capacityPct >= 0.4 ? "#FBBF24" : "#C9CAEF"

  const remaining = data.scheduleTotal - data.scheduleServed

  return (
    <div
      className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12"
      aria-label="Business Snapshot"
    >
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-3">
        Snapshot
      </p>

      {/* Horizontal tiles — scroll on mobile */}
      <div className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
        {/* Revenue Pace */}
        <SnapshotTile title="Revenue Pace">
          <div className="flex items-center gap-3">
            <ArcGauge pct={revenuePct} color={revenueColor} />
            <div className="flex flex-col">
              <span
                className="text-[18px] font-semibold tabular-nums leading-none"
                style={{ color: revenueColor }}
              >
                {Math.round(revenuePct * 100)}%
              </span>
              <span className="text-[11px] text-white/35 mt-1">
                ₹{data.revenueEarned.toLocaleString("en-IN")} earned
              </span>
            </div>
          </div>
        </SnapshotTile>

        {/* Capacity */}
        <SnapshotTile title="Capacity">
          <div className="flex items-center gap-3">
            <ArcGauge pct={capacityPct} color={capacityColor} />
            <div className="flex flex-col">
              <span
                className="text-[18px] font-semibold tabular-nums leading-none"
                style={{ color: capacityColor }}
              >
                {Math.round(capacityPct * 100)}%
              </span>
              <span className="text-[11px] text-white/35 mt-1">
                {remaining > 0 ? `${remaining} remaining` : "Full"}
              </span>
            </div>
          </div>
        </SnapshotTile>

        {/* Schedule Progress */}
        <SnapshotTile title="Schedule">
          <div className="flex flex-col justify-between h-full min-h-[60px]">
            <div>
              <span className="text-[22px] font-semibold text-white tabular-nums leading-none">
                {data.scheduleServed}
                <span className="text-[14px] text-white/25 font-normal">
                  /{data.scheduleTotal}
                </span>
              </span>
              <p className="text-[11px] text-white/35 mt-1">served today</p>
            </div>
            {/* Mini progress bar */}
            <div className="h-[3px] bg-white/[0.06] rounded-full overflow-hidden mt-3 relative">
              <div
                className="absolute inset-y-0 left-0 w-full rounded-full origin-left"
                style={{
                  transform: `scaleX(${capacityPct})`,
                  background: capacityColor,
                  transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              />
            </div>
          </div>
        </SnapshotTile>

        {/* Next Gap — only if one exists */}
        {data.nextGap ? (
          <SnapshotTile title="Next Gap" className="border-[#FBBF24]/20">
            <div className="flex flex-col justify-between h-full min-h-[60px]">
              <span className="text-[20px] font-semibold text-[#FBBF24] leading-none tabular-nums">
                {data.nextGap.time}
              </span>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FBBF24] animate-pulse" />
                <span className="text-[11px] text-white/35">
                  {data.nextGap.durationMinutes}m open slot
                </span>
              </div>
            </div>
          </SnapshotTile>
        ) : (
          <SnapshotTile title="Next Gap" className="opacity-40">
            <div className="flex flex-col justify-between h-full min-h-[60px]">
              <span className="text-[14px] text-white/40 leading-snug">
                No gaps today
              </span>
              <span className="text-[11px] text-white/25 mt-2">Fully booked</span>
            </div>
          </SnapshotTile>
        )}
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function SnapshotSkeleton() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12" aria-hidden="true">
      <div className="adu-shimmer h-3 w-20 rounded mb-3" />
      <div className="flex gap-3 overflow-x-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="adu-shimmer min-w-[130px] h-[98px] rounded-xl"
          />
        ))}
      </div>
    </div>
  )
}

// ─── Empty ───────────────────────────────────────────────────────────────────

export function SnapshotEmpty() {
  return (
    <div className="w-full px-6 pb-6 md:px-10 md:pb-8 lg:px-12">
      <p className="text-[10px] text-white/25 font-semibold uppercase tracking-[0.18em] mb-3">
        Snapshot
      </p>
      <p className="text-[13px] text-white/30">
        No operational data yet today.
      </p>
    </div>
  )
}
