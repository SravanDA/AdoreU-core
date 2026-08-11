"use client"

import { cn } from "@/lib/utils"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { TrendingUp, TrendingDown, Activity } from "lucide-react"

interface PerformanceChartWidgetProps {
  className?: string
  data?: Array<{ time: string; revenue: number; bookings: number }>
  totalRevenue?: number
  revenueTrend?: number
}

// Fallback default timeline if no data points
const DEFAULT_HOURLY = [
  { time: "9 AM", revenue: 0, bookings: 0 },
  { time: "11 AM", revenue: 4500, bookings: 2 },
  { time: "1 PM", revenue: 12000, bookings: 4 },
  { time: "3 PM", revenue: 18500, bookings: 6 },
  { time: "5 PM", revenue: 27000, bookings: 8 },
  { time: "7 PM", revenue: 34000, bookings: 10 },
  { time: "9 PM", revenue: 38000, bookings: 11 },
]

export function PerformanceChartWidget({
  className,
  data = [],
  totalRevenue = 0,
  revenueTrend = 0,
}: PerformanceChartWidgetProps) {
  const chartData = data && data.length > 0 ? data : DEFAULT_HOURLY
  const isPositive = revenueTrend >= 0

  return (
    <div
      className={cn(
        "flex flex-col bg-[#0e1014] border border-[#1f2026] rounded-lg p-4 md:p-5 h-full w-full",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-zinc-400" />
            <span className="text-[13px] font-medium text-zinc-200">
              Hourly Revenue Curve
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="text-[22px] font-semibold tracking-tight text-white tabular-nums">
              ₹{totalRevenue.toLocaleString("en-IN")}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-[11px] font-mono px-1.5 py-0.5 rounded border",
                isPositive
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
              )}
            >
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isPositive ? "+" : ""}
              {revenueTrend.toFixed(1)}% vs 4w avg
            </span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-[#16171d] px-2.5 py-1 rounded border border-[#272832]">
          <span>Real-time</span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="flex-1 w-full min-h-[190px] mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5e6ad2" stopOpacity={0.25} />
                <stop offset="90%" stopColor="#5e6ad2" stopOpacity={0.01} />
                <stop offset="100%" stopColor="#5e6ad2" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 11 }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 11 }}
              tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
              dx={-4}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#16171d",
                borderColor: "#272832",
                borderRadius: "6px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                color: "#ffffff",
                padding: "6px 10px",
                fontSize: "11px",
              }}
              itemStyle={{ color: "#818cf8", fontWeight: 500 }}
              labelStyle={{ color: "#9ca3af", marginBottom: "2px", fontSize: "10px" }}
              cursor={{ stroke: "rgba(94,106,210,0.3)", strokeWidth: 1 }}
              formatter={(value: any) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#5e6ad2"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#chartGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export function PerformanceChartWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#0e1014] border border-[#1f2026] rounded-lg p-5 h-full w-full animate-pulse", className)}>
      <div className="flex flex-col gap-2 mb-6">
        <div className="w-40 h-4 rounded bg-[#181920]" />
        <div className="w-28 h-6 rounded bg-[#181920] mt-1" />
      </div>
      <div className="w-full h-[180px] bg-[#14151a] rounded" />
    </div>
  )
}

