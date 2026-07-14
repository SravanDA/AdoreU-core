"use client"

// AdoreU — Recent Sales Card (Fresha 1:1)
// Design: "Recent sales" card with large currency, appointment count,
// and a dual-line chart (Sales + Appointments). Three-dot menu top-right.

import { useMemo } from "react"
import type { PulseData, DayPhase } from "../types/owner-today.types"
import { cn } from "@/lib/utils"
import { MoreVertical } from "lucide-react"
import { useRouter } from "next/navigation"

// ─── Simple Line Chart ───────────────────────────────────────────────────────

function SalesChart({ data }: { data: PulseData }) {
  const chartW = 480
  const chartH = 200
  const padding = { top: 20, right: 20, bottom: 40, left: 60 }
  const innerW = chartW - padding.left - padding.right
  const innerH = chartH - padding.top - padding.bottom

  // Generate 7 days of mock points from actual data
  const days = useMemo(() => {
    const result = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const dayLabel = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })
      // Use deterministic pseudo-randomness so server and client match
      const pseudoRandom1 = (i * 13.54) % 1
      const pseudoRandom2 = (i * 7.12) % 1
      
      const salesValue = i === 0
        ? data.revenueEarned
        : Math.round(data.revenueEarned * (0.2 + pseudoRandom1 * 0.6))
      const appointmentValue = i === 0
        ? data.scheduleServed
        : Math.round(data.scheduleTotal * (0.1 + pseudoRandom2 * 0.5))
      result.push({ label: dayLabel, sales: salesValue, appointments: appointmentValue })
    }
    return result
  // ponytail: only recalculate when revenue changes, not every render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.revenueEarned, data.scheduleServed, data.scheduleTotal])

  const maxSales = Math.max(...days.map(d => d.sales), 1)
  const yLabels = [0, Math.round(maxSales * 0.25), Math.round(maxSales * 0.5), Math.round(maxSales * 0.75), maxSales]

  function toX(i: number) {
    return padding.left + (i / (days.length - 1)) * innerW
  }
  function toYSales(v: number) {
    return padding.top + innerH - (v / maxSales) * innerH
  }
  function toYAppointments(v: number) {
    const maxAppt = Math.max(...days.map(d => d.appointments), 1)
    return padding.top + innerH - (v / maxAppt) * innerH
  }

  const salesPath = days.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toYSales(d.sales)}`).join(" ")
  const apptPath = days.map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toYAppointments(d.appointments)}`).join(" ")

  return (
    <div className="mt-4">
      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto" aria-hidden="true">
        {/* Grid lines */}
        {yLabels.map((val, i) => {
          const y = padding.top + innerH - (val / maxSales) * innerH
          return (
            <g key={i}>
              <line x1={padding.left} y1={y} x2={chartW - padding.right} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth={0.5} />
              <text x={padding.left - 8} y={y + 3} textAnchor="end" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="inherit">
                ₹{val >= 1000 ? `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}K` : val.toLocaleString()}
              </text>
            </g>
          )
        })}

        {/* Vertical grid lines */}
        {days.map((d, i) => (
          <g key={i}>
            <line x1={toX(i)} y1={padding.top} x2={toX(i)} y2={padding.top + innerH} stroke="rgba(255,255,255,0.04)" strokeWidth={0.5} />
            <text x={toX(i)} y={chartH - 8} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="inherit">
              {d.label}
            </text>
          </g>
        ))}

        {/* Sales line (purple/blue) */}
        <path d={salesPath} fill="none" stroke="#7C6CFA" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {/* Appointments line (green) */}
        <path d={apptPath} fill="none" stroke="#4ADE80" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {/* Dots */}
        {days.map((d, i) => (
          <g key={`dots-${i}`}>
            <circle cx={toX(i)} cy={toYSales(d.sales)} r={3} fill="#7C6CFA" />
            <circle cx={toX(i)} cy={toYAppointments(d.appointments)} r={3} fill="#4ADE80" />
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-2 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#7C6CFA]" />
          <span className="text-caption2 text-adu-text-secondary">Sales</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#4ADE80]" />
          <span className="text-caption2 text-adu-text-secondary">Appointments</span>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function PulseStrip({ data, phase }: { data: PulseData; phase: DayPhase }) {
  const router = useRouter()
  const totalRevenue = data.revenueEarned
  const appointmentValue = data.revenueEarned > 0 ? data.revenueEarned * 0.85 : 0

  return (
    <div
      onClick={() => router.push("/sales?tab=recent-transactions")}
      className="rounded-2xl border border-adu-border p-6 relative cursor-pointer hover:bg-adu-surface-hover transition-colors"
      aria-label="Recent sales"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-heading text-adu-text">Recent sales</h2>
          <p className="text-caption2 text-adu-text-secondary mt-0.5">Last 7 days</p>
        </div>
        <button className="text-adu-text-muted hover:text-adu-text transition-colors duration-300 p-1" aria-label="More options">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Large Currency */}
      <div className="mt-4">
        <p className="text-[32px] font-semibold text-adu-text tracking-[-0.04em] tabular-nums leading-none">
          ₹{totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>

      {/* Appointment Stats */}
      <div className="mt-3 space-y-0.5">
        <p className="text-body2 text-adu-text-secondary">
          Appointments <span className="text-adu-text font-medium">{data.scheduleTotal}</span>
        </p>
        <p className="text-body2 text-adu-text-secondary">
          Appointments value <span className="text-adu-text font-medium">₹{appointmentValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </p>
      </div>

      {/* Chart */}
      <SalesChart data={data} />
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

export function PulseSkeleton() {
  return (
    <div
      className="rounded-2xl border border-adu-border p-6"
      aria-hidden="true"
    >
      <div className="space-y-4">
        <div className="adu-shimmer h-6 w-32 rounded-md" />
        <div className="adu-shimmer h-4 w-20 rounded-md" />
        <div className="adu-shimmer h-10 w-48 rounded-md" />
        <div className="adu-shimmer h-4 w-36 rounded-md" />
        <div className="adu-shimmer h-[160px] w-full rounded-md mt-4" />
      </div>
    </div>
  )
}
