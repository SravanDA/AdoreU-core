"use client"

// AdoreU — Revenue Flow
// Question: "Where is today's money coming from?"
// Design: Stacked horizontal bar + 7-day sparkline.

import { useMemo } from "react"
import type { RevenueIntelligenceView } from "../../types/business.types"
import type { SalesDay } from "../../actions/intelligence-v3.actions"

interface Props {
  revenue: RevenueIntelligenceView
  salesChart: {
    days: SalesDay[]
    totalSales: number
    totalAppointments: number
  }
}

const STREAM_COLORS = {
  services:    { bg: "#4ADE80", label: "Services" },
  products:    { bg: "#3B82F6", label: "Products" },
  memberships: { bg: "#A78BFA", label: "Memberships" },
  packages:    { bg: "#FBBF24", label: "Packages" },
} as const

export function RevenueFlow({ revenue, salesChart }: Props) {
  const breakdown = revenue.breakdown ?? { services: 0, products: 0, memberships: 0, packages: 0 }
  const total = breakdown.services + breakdown.products + breakdown.memberships + breakdown.packages

  const segments = useMemo(() => {
    if (total === 0) return []
    return [
      { key: "services", value: breakdown.services, pct: breakdown.services / total, ...STREAM_COLORS.services },
      { key: "products", value: breakdown.products, pct: breakdown.products / total, ...STREAM_COLORS.products },
      { key: "memberships", value: breakdown.memberships, pct: breakdown.memberships / total, ...STREAM_COLORS.memberships },
      { key: "packages", value: breakdown.packages, pct: breakdown.packages / total, ...STREAM_COLORS.packages },
    ].filter((s) => s.value > 0)
  }, [breakdown, total])

  // Build sparkline path
  const sparkline = useMemo(() => {
    const data = salesChart.days.map((d) => d.sales)
    if (data.length < 2) return ""
    const max = Math.max(...data, 1)
    const w = 200
    const h = 48
    const points = data.map((v, i) => ({
      x: (i / (data.length - 1)) * w,
      y: h - (v / max) * h,
    }))
    let path = `M ${points[0].x},${points[0].y}`
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i]
      const next = points[i + 1]
      const cx = (curr.x + next.x) / 2
      path += ` C ${cx},${curr.y} ${cx},${next.y} ${next.x},${next.y}`
    }
    return path
  }, [salesChart.days])

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-6">
        Where is the money coming from?
      </p>

      <div className="flex flex-col md:flex-row gap-10 md:gap-16">
        {/* Left: Breakdown */}
        <div className="flex-1 min-w-0">
          {/* Hero Total */}
          <div className="mb-6">
            <span className="text-[36px] md:text-[42px] font-light text-adu-text tabular-nums tracking-tight">
              ₹{total.toLocaleString("en-IN")}
            </span>
            <span className="text-[13px] text-adu-text/30 ml-3">this month</span>
          </div>

          {/* Stacked Bar */}
          {total > 0 && (
            <div className="flex w-full h-[6px] rounded-full overflow-hidden mb-6">
              {segments.map((seg) => (
                <div
                  key={seg.key}
                  style={{
                    width: `${seg.pct * 100}%`,
                    background: seg.bg,
                    transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                />
              ))}
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {segments.map((seg) => (
              <div key={seg.key} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: seg.bg }} />
                <span className="text-[12px] text-adu-text-muted font-medium">
                  {seg.label}
                </span>
                <span className="text-[12px] text-adu-text-secondary font-semibold tabular-nums">
                  ₹{seg.value.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>

          {/* Revenue at risk */}
          {revenue.revenueAtRisk > 0 && (
            <div className="mt-6 flex items-center gap-2.5 px-4 py-3 rounded-lg border border-adu-border/10 bg-[#F87171]/[0.03]">
              <div className="w-1.5 h-1.5 rounded-full bg-[#F87171]" />
              <span className="text-[13px] text-adu-text-secondary">
                ₹{revenue.revenueAtRisk.toLocaleString("en-IN")} at risk from overdue customers
              </span>
            </div>
          )}
        </div>

        {/* Right: 7-Day Sparkline */}
        <div className="shrink-0 flex flex-col items-end">
          <p className="text-[10px] font-semibold text-adu-text/20 uppercase tracking-[0.15em] mb-3">
            Last 7 Days
          </p>
          <svg width={200} height={48} viewBox="0 -4 200 56" className="overflow-visible">
            <defs>
              <linearGradient id="rev-spark-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
              </linearGradient>
            </defs>
            {sparkline && (
              <>
                <path d={`${sparkline} L 200,48 L 0,48 Z`} fill="url(#rev-spark-fill)" />
                <path
                  d={sparkline}
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 4px rgba(74,222,128,0.2))" }}
                />
              </>
            )}
          </svg>
          <div className="flex gap-4 mt-2">
            <span className="text-[11px] text-adu-text/30 tabular-nums">
              ₹{salesChart.totalSales.toLocaleString("en-IN")} total
            </span>
            <span className="text-[11px] text-adu-text/30 tabular-nums">
              {salesChart.totalAppointments} appts
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
