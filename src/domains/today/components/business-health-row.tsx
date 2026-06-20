"use client"

// AdoreU — Business Health Row
// Design: Subtle status dots, typography-first. No glow effects.
// Usage: Business screen only. Removed from Today per design reset.

import type { BusinessHealthIndicator } from "@/domains/intelligence/types/owner-intelligence.types"

export function BusinessHealthRow({ indicators }: { indicators: BusinessHealthIndicator[] }) {

  const getStatusDot = (status: string) => {
    switch (status) {
      case "healthy": return "bg-adu-sky"
      case "warning": return "bg-adu-warning"
      case "critical": return "bg-adu-critical"
      default: return "bg-white/30"
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-[10px] font-bold text-white/25 uppercase tracking-[0.2em]">
        Business Pulse
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
        {indicators.map((ind, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <div className={`w-1.5 h-1.5 rounded-full ${getStatusDot(ind.status)}`} />
              <p className="text-[11px] font-medium text-white/30 uppercase tracking-widest">{ind.dimension}</p>
            </div>
            <div>
              <p className="text-[22px] font-light text-white tracking-tight leading-none mb-1">{ind.value}</p>
              <p className="text-[11px] text-white/25 truncate">{ind.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
