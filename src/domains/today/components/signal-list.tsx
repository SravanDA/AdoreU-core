// AdoreU — Signal Row (Business Signals)
// 4 cards: Retention, Revenue, Utilization, No Show Rate.
// Each: label, status badge, trend text, sparkline.
// Owner reads trend direction in under 2 seconds.

import type { SignalCard } from "@/domains/intelligence/types/owner-intelligence.types"
import { Sparkline } from "./sparkline"
import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  critical: "text-adu-critical",
  positive: "text-adu-positive",
  neutral: "text-adu-text-secondary",
}

const SPARKLINE_COLORS: Record<string, string> = {
  critical: "#F87171",
  positive: "#4ADE80",
  neutral: "#555759",
}

interface SignalRowProps {
  signals: SignalCard[]
}

export function SignalRow({ signals }: SignalRowProps) {
  return (
    <div className="bg-transparent flex flex-col md:flex-row">
      {/* Header */}
      <div className="w-full md:w-[200px] p-6 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02] flex items-start">
        <span className="text-[10px] text-adu-text-secondary uppercase tracking-widest font-bold">Business Signals</span>
      </div>

      {/* 4 Signal Cards */}
      <div className="flex-1 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
        {signals.map((signal) => {
          const color = SPARKLINE_COLORS[signal.statusType] ?? "#555759"
          const textClass = STATUS_STYLES[signal.statusType] ?? "text-adu-text-secondary"

          return (
            <div key={signal.label} className="p-8 hover:bg-white/[0.02] transition-colors cursor-pointer group">
              <p className="text-[11px] text-adu-text-muted mb-2 uppercase tracking-wider font-bold">{signal.label}</p>
              <p className={cn("text-[18px] font-medium mb-1", textClass)}>
                {signal.status}
              </p>
              <p className="text-[11px] text-adu-text-muted mb-3">
                {signal.trend}
              </p>
              <Sparkline
                points={signal.sparkline}
                color={color}
                width={100}
                height={28}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function SignalRowSkeleton() {
  return (
    <div className="bg-transparent flex flex-col md:flex-row relative overflow-hidden">
      {/* Header */}
      <div className="w-full md:w-[200px] p-6 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02]">
        <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* 4 signal columns */}
      <div className="flex-1 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-8">
            {/* Label */}
            <div className="h-2 w-12 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-2.5" />
            {/* Status value */}
            <div className="h-3 w-8 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-1.5" />
            {/* Trend text */}
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-3" />
            {/* Sparkline space */}
            <div className="h-7" />
          </div>
        ))}
      </div>
    </div>
  )
}
