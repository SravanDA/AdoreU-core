import { Activity, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { GlassCard } from "../signature/glass-card"
import { cn } from "@/lib/utils"

interface HeatmapDay {
  date: string
  count: number
}

interface StaffEngagement {
  staffId: string
  staffName: string
  days: HeatmapDay[]
}

interface BookingEngagementWidgetProps {
  data: StaffEngagement[]
  className?: string
}

export function BookingEngagementWidget({ data, className }: BookingEngagementWidgetProps) {
  // Generate the last 14 days array for columns
  const today = new Date()
  const last14Days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - 13 + i)
    return {
      dateObj: d,
      dateStr: d.toISOString().split("T")[0],
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.getDate()
    }
  })

  // Normalize data to fit the 14 day grid
  const gridData = data.map((staff) => {
    const dayCounts = last14Days.map((day) => {
      const match = staff.days.find((d) => d.date === day.dateStr)
      return match ? match.count : 0
    })
    return {
      name: staff.staffName.split(" ")[0],
      counts: dayCounts
    }
  })

  // Fill empty rows if needed (to maintain visual grid height)
  while (gridData.length < 5) {
    gridData.push({ name: "-", counts: Array(14).fill(0) })
  }

  const maxVisibleStaff = gridData.slice(0, 5)

  const getHeatmapColor = (count: number) => {
    if (count === 0) return "bg-[#14151b] border border-[#20212a]"
    if (count <= 2) return "bg-[#1e2030] border border-[#2d3045]"
    if (count <= 5) return "bg-[#312e81]/60 border border-[#4338ca]/60"
    return "bg-indigo-600 border border-indigo-500 text-white"
  }

  return (
    <GlassCard className={cn("p-4 md:p-5 flex flex-col justify-between h-full min-h-[340px]", className)}>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-zinc-400" />
            <h3 className="text-[13px] font-medium tracking-tight text-zinc-200">
              Staff Schedule Density (14 Days)
            </h3>
          </div>

          <Link
            href="/analytics/team"
            className="text-zinc-400 hover:text-zinc-200 transition-colors p-1 rounded hover:bg-[#181920]"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2.5 mb-4 text-[11px] font-mono text-zinc-400">
          <span>Density:</span>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#14151b] border border-[#20212a]" />
            <span>0</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#1e2030] border border-[#2d3045]" />
            <span>1-2</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#312e81]/60 border border-[#4338ca]/60" />
            <span>3-5</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-sm bg-indigo-600 border border-indigo-500" />
            <span>6+</span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="flex-1 flex flex-col justify-end">
        <div className="flex">
          {/* Y Axis - Staff Names */}
          <div className="flex flex-col gap-1.5 mr-2 pt-0.5">
            {maxVisibleStaff.map((staff, i) => (
              <div key={i} className="h-6 flex items-center justify-end w-7">
                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tight truncate max-w-full">
                  {staff.name === "-" ? "" : staff.name.substring(0, 3)}
                </span>
              </div>
            ))}
          </div>

          {/* Grid Area */}
          <div className="flex-1 flex flex-col gap-1.5">
            {maxVisibleStaff.map((staff, i) => (
              <div key={i} className="flex gap-1 justify-between h-6">
                {staff.counts.map((count, j) => (
                  <div
                    key={j}
                    className={cn(
                      "flex-1 rounded-sm transition-colors hover:border-zinc-400 cursor-default",
                      getHeatmapColor(count)
                    )}
                    title={staff.name !== "-" ? `${staff.name}: ${count} appts on ${last14Days[j].dateStr}` : undefined}
                  />
                ))}
              </div>
            ))}

            {/* X Axis - Dates */}
            <div className="flex gap-1 justify-between mt-1.5">
              {last14Days.map((day, i) => (
                <div key={i} className="flex-1 flex justify-center">
                  <span className="text-[9px] font-mono text-zinc-400">
                    {day.dayNum}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}

export function BookingEngagementWidgetSkeleton({ className }: { className?: string }) {
  return (
    <GlassCard className={cn("p-5 flex flex-col justify-between h-full min-h-[360px] animate-pulse", className)}>
      <div className="flex items-start justify-between mb-8">
        <div className="w-40 h-5 bg-white/[0.06] rounded-[4px]" />
        <div className="w-5 h-5 rounded-[4px] bg-white/[0.06]" />
      </div>

      <div className="flex-1 flex flex-col gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-7 h-6 bg-white/[0.04] rounded-[4px]" />
            <div className="flex-1 flex gap-1.5">
              {Array.from({ length: 14 }).map((_, j) => (
                <div key={j} className="flex-1 h-6 rounded-[4px] bg-white/[0.04]" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

