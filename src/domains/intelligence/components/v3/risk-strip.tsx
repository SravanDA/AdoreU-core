"use client"

// AdoreU — Risk & Signal Strip
// Question: "What needs my attention right now?"
// Design: Horizontal scrollable strip of risk cards, severity-sorted.

import type { BusinessSignal } from "../../types/business.types"

interface Props {
  risks: BusinessSignal[]
}

const SEVERITY_CONFIG = {
  critical: { dot: "#EF4444", bg: "rgba(239,68,68,0.04)", border: "rgba(239,68,68,0.15)", glow: "0 0 12px rgba(239,68,68,0.1)" },
  warning:  { dot: "#FBBF24", bg: "rgba(251,191,36,0.03)", border: "rgba(251,191,36,0.10)", glow: "none" },
  info:     { dot: "color-mix(in srgb, var(--foreground) 30%, transparent)", bg: "color-mix(in srgb, var(--foreground) 1%, transparent)", border: "color-mix(in srgb, var(--foreground) 6%, transparent)", glow: "none" },
} as const

export function RiskStrip({ risks }: Props) {
  // Sort: critical first, then warning, then info
  const sorted = [...risks].sort((a, b) => {
    const order = { critical: 0, warning: 1, info: 2 }
    return (order[a.severity as keyof typeof order] ?? 2) - (order[b.severity as keyof typeof order] ?? 2)
  })

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-6">
        What needs my attention?
      </p>

      {sorted.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-adu-border bg-adu-surface">
          <div className="w-2 h-2 rounded-full bg-[#4ADE80]" style={{ boxShadow: "0 0 6px rgba(74,222,128,0.3)" }} />
          <p className="text-[14px] text-adu-text/45 font-light">
            All clear. No critical risks detected right now.
          </p>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar">
          {sorted.map((risk) => {
            const config = SEVERITY_CONFIG[risk.severity as keyof typeof SEVERITY_CONFIG] || SEVERITY_CONFIG.info
            return (
              <div
                key={risk.id}
                className="shrink-0 w-[280px] md:w-[320px] rounded-xl border p-5 transition-all duration-200 hover:border-adu-border"
                style={{
                  background: config.bg,
                  borderColor: config.border,
                  boxShadow: config.glow,
                }}
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: config.dot }}
                  />
                  <span className="text-[10px] font-semibold text-adu-text/30 uppercase tracking-[0.15em]">
                    {risk.severity}
                  </span>
                </div>
                <h3 className="text-[15px] font-medium text-adu-text leading-snug mb-1.5 line-clamp-2">
                  {risk.title}
                </h3>
                <p className="text-[13px] text-adu-text/35 font-light leading-relaxed line-clamp-2">
                  {risk.description}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
