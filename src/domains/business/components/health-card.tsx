// AdoreU — Health Card
// Displays the qualitative business health state.
// Principle: Narrative over numbers.

import type { BusinessHealthScore, HealthStatus } from "../types/business.types"
import { cn } from "@/lib/utils"

export function HealthCard({ health }: { health: BusinessHealthScore }) {
  // Color mapping based on status
  const colorMap: Record<HealthStatus, string> = {
    excellent: "text-adu-positive",
    healthy: "text-adu-positive",
    watch: "text-adu-warning",
    at_risk: "text-adu-critical",
    critical: "text-adu-critical"
  }

  const bgMap: Record<HealthStatus, string> = {
    excellent: "bg-adu-positive",
    healthy: "bg-adu-positive",
    watch: "bg-adu-warning",
    at_risk: "bg-adu-critical",
    critical: "bg-adu-critical"
  }

  return (
    <div className="rounded-none border border-white/[0.04] bg-[#121212] p-6 shadow-sm overflow-hidden relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Left: The State */}
        <div>
          <h2 className="text-[12px] text-adu-text-secondary uppercase tracking-wider mb-3">Business Health</h2>
          <div className="flex items-center gap-3">
            <div className={cn("w-3 h-3 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]", bgMap[health.status])} />
            <h3 className="text-[28px] font-semibold tracking-tight text-white capitalize leading-none">
              {health.status.replace('_', ' ')}
            </h3>
          </div>
        </div>

        {/* Right: The Breakdown */}
        <div className="flex flex-col sm:flex-row gap-6 md:pl-8 md:border-l border-white/[0.04]">
          <div>
            <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-1">Main Strength</p>
            <p className="text-[14px] text-white font-medium">{health.mainStrength}</p>
          </div>
          <div>
            <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-1">Main Concern</p>
            <p className="text-[14px] text-[#FF453A] font-medium">{health.mainConcern}</p>
          </div>
        </div>

      </div>
    </div>
  )
}

export function HealthCardSkeleton() {
  return (
    <div className="rounded-none border border-white/[0.04] bg-transparent p-6 min-h-[100px] relative overflow-hidden">
      <div className="flex flex-col md:flex-row justify-between gap-6 h-full">
        {/* Left: status */}
        <div className="w-[200px]">
          <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-full mb-4" />
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-transparent border border-white/[0.06] adu-shimmer" />
            <div className="h-6 w-28 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
        </div>

        {/* Right: two columns */}
        <div className="flex-1 md:pl-8 md:border-l border-white/[0.04] flex gap-8">
          <div className="flex-1 space-y-2">
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-full" />
            <div className="h-3 w-28 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-full" />
            <div className="h-3 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
        </div>
      </div>
    </div>
  )
}

