// AdoreU — Metric Card Component
// Single-purpose metric card for the executive row.
// Each card: label, value, trend, sparkline. That's it.

import type { MetricCard as MetricCardType, BusinessHealthCard } from "@/domains/intelligence/types/owner-intelligence.types"
import { Sparkline } from "./sparkline"
import { cn } from "@/lib/utils"
import { Info } from "lucide-react"

interface MetricCardProps {
  data: MetricCardType | BusinessHealthCard
  /** Icon element for the top-right corner */
  icon?: React.ReactNode
  sparklineColor?: string
}

function isHealthCard(d: MetricCardType | BusinessHealthCard): d is BusinessHealthCard {
  return "score" in d
}

export function MetricCard({ data, icon, sparklineColor }: MetricCardProps) {
  const trendColor =
    data.trendDirection === "up"
      ? "text-adu-positive"
      : data.trendDirection === "down"
        ? "text-adu-critical"
        : "text-adu-text-muted"

  const lineColor =
    sparklineColor ??
    (data.trendDirection === "up"
      ? "#4ADE80"
      : data.trendDirection === "down"
        ? "#F87171"
        : "#555759")

  return (
    <div className="relative flex flex-col justify-between bg-transparent p-6 min-h-[140px] overflow-hidden group hover:bg-white/[0.02] transition-colors cursor-pointer active:scale-[0.98] border-none">
      {/* Subtle hover gradient */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${lineColor}, transparent 70%)` }}
      />
      
      {/* Default State */}
      <div className="flex flex-col h-full relative z-10 transition-opacity duration-300 group-hover:opacity-0">
        <div className="flex items-center justify-between mb-auto">
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] font-bold text-white/40 uppercase tracking-widest">
              {data.label}
            </span>
            {isHealthCard(data) && (
              <Info className="w-3 h-3 text-white/30" />
            )}
          </div>
          {icon && (
            <div className="text-white/30">{icon}</div>
          )}
        </div>

        <div className="mt-3">
          {isHealthCard(data) ? (
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-medium tracking-tight md:text-4xl font-light text-white leading-none">
                {data.score}
              </span>
              <span className="text-[14px] text-white/50 font-medium">
                / 100
              </span>
            </div>
          ) : (
            <span className="text-2xl font-medium tracking-tight md:text-4xl font-light text-white leading-none">
              {data.value}
            </span>
          )}
        </div>

        {data.subtext && (
          <p className="text-[12px] text-adu-sky mt-1">{data.subtext}</p>
        )}

        <div className="flex items-end justify-between mt-4">
          <span className={cn("text-[11px] font-medium tracking-wide", trendColor)}>
            {data.trendDirection === "up" && "↑ "}
            {data.trendDirection === "down" && "↓ "}
            {data.trend}
          </span>
          <div className="relative w-24 h-12">
            <Sparkline
              points={data.sparkline}
              color={lineColor}
              width={96}
              height={48}
              className="absolute inset-0 w-full h-full"
            />
          </div>
        </div>
      </div>

      {/* Hover State (Only for Health Card right now) */}
      {isHealthCard(data) && (
        <div className="absolute inset-0 bg-adu-background/90 backdrop-blur-sm p-6 flex flex-col justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.1em] mb-3">
            Why {data.score}?
          </p>
          <ul className="space-y-1">
            {data.reasons?.map((reason, i) => (
              <li key={i} className="text-[13px] text-white/80 flex items-center gap-2">
                <div className={cn("w-1.5 h-1.5 rounded-full", reason.includes("Strong") ? "bg-adu-positive" : reason.includes("Weak") || reason.includes("Low") ? "bg-adu-critical" : "bg-white/30")} />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ─── Skeleton — Structural Twin ───────────────────────────────
// Mirrors real MetricCard layout exactly: label + value + trend/sparkline

export function MetricCardSkeleton() {
  return (
    <div className="relative flex flex-col justify-between bg-transparent p-6 min-h-[140px] overflow-hidden">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Value */}
      <div className="mt-4">
        <div className="h-6 w-12 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Trend + sparkline row */}
      <div className="flex items-end justify-between mt-3">
        <div className="h-2 w-8 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>
    </div>
  )
}

