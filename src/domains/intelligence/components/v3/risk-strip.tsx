"use client"

// AdoreU — Risk & Signal Strip
// Question: "What needs my attention right now?"
// Design: Horizontal scrollable strip of risk cards, severity-sorted.

import type { BusinessSignal } from "../../types/business.types"

interface Props {
  risks: BusinessSignal[]
}

const SEVERITY_CONFIG = {
  critical: { dot: "var(--adu-critical)", bg: "var(--surface)", border: "var(--surface)", glow: "0 0 12px var(--surface)" },
  warning:  { dot: 'var(--adu-warning)', bg: "var(--surface)", border: "var(--surface)", glow: "none" },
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
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-6">
        What needs my attention?
      </p>

      {sorted.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-adu-border bg-adu-surface">
          <div className="w-2 h-2 rounded-full bg-pulse-green" style={{ boxShadow: "0 0 6px var(--surface)" }} />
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
                  <span className="text-[10px] font-medium text-adu-text/30 uppercase tracking-[0.15em]">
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
