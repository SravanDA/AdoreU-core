// AdoreU — Metric Summary Card
// Context cards for the right column of the Pulse view.

import { cn } from "@/lib/utils"
import { ArrowUpRight, ArrowDownRight, Minus, AlertCircle } from "lucide-react"

interface MetricSummaryProps {
  title: string
  primaryValue: string
  primaryLabel: string
  trend: "up" | "down" | "stable"
  trendValue: string
  details: { label: string; value: string }[]
  signal?: string | null
}

export function MetricSummaryCard({
  title,
  primaryValue,
  primaryLabel,
  trend,
  trendValue,
  details,
  signal
}: MetricSummaryProps) {
  const trendColor = 
    trend === "up" ? "text-adu-positive" : 
    trend === "down" ? "text-adu-critical" : 
    "text-adu-text-muted"

  const TrendIcon = 
    trend === "up" ? ArrowUpRight : 
    trend === "down" ? ArrowDownRight : 
    Minus

  return (
    <div className="rounded-none border border-adu-border bg-[#1A1D1F] p-5">
      <h3 className="text-[12px] font-medium text-adu-text-secondary uppercase tracking-wider mb-4">
        {title}
      </h3>
      
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-[28px] font-semibold text-white leading-none mb-1">
            {primaryValue}
          </p>
          <p className="text-[12px] text-adu-text-muted">
            {primaryLabel}
          </p>
        </div>
        <div className={cn("flex items-center gap-1", trendColor)}>
          <TrendIcon className="w-4 h-4" />
          <span className="text-[13px] font-medium capitalize">{trendValue}</span>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-adu-border/50">
        {details.map((detail, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <span className="text-[13px] text-adu-text-secondary">{detail.label}</span>
            <span className="text-[13px] text-white font-medium">{detail.value}</span>
          </div>
        ))}
      </div>

      {signal && (
        <div className="mt-4 bg-white/[0.03] rounded-none p-3 flex items-start gap-2.5 border border-white/[0.02]">
          <AlertCircle className="w-4 h-4 text-adu-sky shrink-0 mt-0.5" />
          <p className="text-[12px] text-adu-sky leading-snug">{signal}</p>
        </div>
      )}
    </div>
  )
}

export function MetricSummaryCardSkeleton() {
  return (
    <div className="rounded-none border border-adu-border bg-[#1A1D1F] p-5 adu-shimmer min-h-[200px]">
      <div className="h-3 w-20 bg-white/[0.06] rounded-none mb-6" />
      <div className="flex justify-between items-end mb-6">
        <div>
          <div className="h-8 w-32 bg-white/[0.08] rounded-none mb-2" />
          <div className="h-3 w-16 bg-white/[0.04] rounded-none" />
        </div>
        <div className="h-5 w-16 bg-white/[0.04] rounded-none" />
      </div>
      <div className="space-y-4 pt-4 border-t border-white/5">
        <div className="flex justify-between">
          <div className="h-3 w-24 bg-white/[0.04] rounded-none" />
          <div className="h-3 w-12 bg-white/[0.06] rounded-none" />
        </div>
        <div className="flex justify-between">
          <div className="h-3 w-20 bg-white/[0.04] rounded-none" />
          <div className="h-3 w-16 bg-white/[0.06] rounded-none" />
        </div>
      </div>
    </div>
  )
}
