"use client"

// AdoreU — Linear-Grade Revenue & Pacing Deck
// Real-time daily revenue, pacing against 4-week average, and hourly performance.

import { useMemo } from "react"
import { GlassCard } from "../signature/glass-card"
import { Odometer } from "../signature/odometer"
import { PerformanceChartWidget } from "./performance-chart-widget"
import type { PulseData } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, CircleDollarSign } from "lucide-react"

interface RevenueRunwayDeckProps {
  pulse: PulseData
  className?: string
}

export function RevenueRunwayDeck({ pulse, className }: RevenueRunwayDeckProps) {
  const { revenueEarned, capacityRemaining, scheduleServed, scheduleTotal, trends, hourlyPerformance } = pulse

  // Pacing calculations
  const projectedClose = useMemo(() => {
    return revenueEarned + Math.round(capacityRemaining * 0.75)
  }, [revenueEarned, capacityRemaining])

  const paceDelta = trends?.revenueChange ?? 0
  const isPaceAhead = paceDelta >= 0

  // RevPAH (Revenue Per Available Hour)
  const revPah = useMemo(() => {
    const hoursElapsed = Math.max(new Date().getHours() - 9, 1)
    return scheduleServed > 0 ? Math.round(revenueEarned / hoursElapsed) : Math.round(revenueEarned / 1)
  }, [revenueEarned, scheduleServed])

  const completionPct = scheduleTotal > 0 ? Math.round((scheduleServed / scheduleTotal) * 100) : 0

  return (
    <div className={cn("w-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch", className)}>
      {/* Left 5 Cols: Key Metric Summary */}
      <div className="lg:col-span-5 flex flex-col">
        <GlassCard className="p-4 md:p-5 flex flex-col justify-between flex-1" elevated>
          <div>
            {/* Header row */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CircleDollarSign className="w-4 h-4 text-zinc-400" />
                <span className="text-[13px] font-medium text-zinc-200">
                  Revenue & Pacing
                </span>
              </div>
              <div
                className={cn(
                  "flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded border",
                  isPaceAhead
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                )}
              >
                {isPaceAhead ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{isPaceAhead ? "+" : ""}{paceDelta.toFixed(1)}% vs 4w avg</span>
              </div>
            </div>

            {/* Realized Value */}
            <div className="my-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">EARNED TODAY</span>
              <div className="text-[32px] md:text-[36px] font-semibold tracking-tight text-white mt-0.5 flex items-baseline gap-1">
                <Odometer value={revenueEarned} prefix="₹" />
              </div>
            </div>

            {/* Sub-Metrics Grid */}
            <div className="mt-4 pt-3.5 border-t border-[#1e2026] grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">PROJECTED CLOSE</span>
                <div className="text-[16px] font-medium text-white tracking-tight mt-0.5 tabular-nums">
                  ₹{projectedClose.toLocaleString("en-IN")}
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 block">Estimated from remaining slots</span>
              </div>
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">REVPAH (RATE/HR)</span>
                <div className="text-[16px] font-medium text-zinc-200 tracking-tight mt-0.5 tabular-nums">
                  ₹{revPah.toLocaleString("en-IN")}<span className="text-[11px] font-normal text-zinc-400">/hr</span>
                </div>
                <span className="text-[11px] text-zinc-400 mt-0.5 block">Across active stations</span>
              </div>
            </div>
          </div>

          {/* Linear Progress Bar */}
          <div className="mt-4 pt-3 border-t border-[#1e2026]">
            <div className="flex justify-between items-center text-[11px] text-zinc-400 mb-1.5 font-mono">
              <span>SCHEDULE PROGRESS</span>
              <span className="text-zinc-200">
                <span className="text-white font-medium">{completionPct}%</span> ({scheduleServed}/{scheduleTotal} appointments)
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#181920] rounded-full overflow-hidden border border-[#272832]">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(completionPct, 2)}%` }}
              />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Right 7 Cols: Hourly Revenue Chart */}
      <div className="lg:col-span-7 flex">
        <PerformanceChartWidget
          data={hourlyPerformance}
          totalRevenue={revenueEarned}
          revenueTrend={trends?.revenueChange ?? 0}
          className="w-full h-full min-h-[290px]"
        />
      </div>
    </div>
  )
}


