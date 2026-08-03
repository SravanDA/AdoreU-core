import { MoreVertical } from "lucide-react"
import Link from "next/link"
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
      dateStr: d.toISOString().split('T')[0],
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate()
    }
  })

  // Normalize data to fit the 14 day grid
  const gridData = data.map(staff => {
    const dayCounts = last14Days.map(day => {
      const match = staff.days.find(d => d.date === day.dateStr)
      return match ? match.count : 0
    })
    return {
      name: staff.staffName.split(' ')[0], // First name only
      counts: dayCounts
    }
  })

  // Fill empty rows if needed (to maintain visual grid height)
  while (gridData.length < 5) {
    gridData.push({ name: "-", counts: Array(14).fill(0) })
  }

  const maxVisibleStaff = gridData.slice(0, 5) // Cap at 5 for visual consistency

  const getOpacityForCount = (count: number) => {
    if (count === 0) return "bg-adu-border/40"
    if (count <= 2) return "bg-emerald-500/30"
    if (count <= 5) return "bg-emerald-500/60"
    return "bg-emerald-500"
  }

  return (
    <div className={cn("flex flex-col bg-card border border-border rounded-xl p-6 h-full min-h-[380px]", className)}>
      <div className="flex items-start justify-between mb-8">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-medium text-foreground tracking-tight">Staff Utilization</h3>
          <span className="text-sm text-muted-foreground">14-day schedule density</span>
        </div>
        
        <Link href="/analytics/team" className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted/20">
          <MoreVertical className="w-5 h-5" />
        </Link>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-8 pl-14">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-[3px] bg-adu-border/40" />
          <span className="text-[12px] text-muted-foreground font-medium">Free</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-[3px] bg-emerald-500/30" />
          <span className="text-[12px] text-muted-foreground font-medium">Light</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-[3px] bg-emerald-500/60" />
          <span className="text-[12px] text-muted-foreground font-medium">Optimal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-[3px] bg-emerald-500" />
          <span className="text-[12px] text-muted-foreground font-medium">Maxed</span>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="flex-1 flex flex-col justify-end">
        <div className="flex">
          {/* Y Axis - Staff Names */}
          <div className="flex flex-col gap-[6px] mr-3 pt-1">
            {maxVisibleStaff.map((staff, i) => (
              <div key={i} className="h-8 flex items-center justify-end w-10">
                <span className="text-[10px] font-medium text-adu-text-muted uppercase tracking-wider truncate max-w-full">
                  {staff.name === "-" ? "" : staff.name.substring(0, 3)}
                </span>
              </div>
            ))}
          </div>

          {/* Grid Area */}
          <div className="flex-1 flex flex-col gap-[6px]">
            {maxVisibleStaff.map((staff, i) => (
              <div key={i} className="flex gap-[6px] justify-between h-8">
                {staff.counts.map((count, j) => (
                  <div 
                    key={j} 
                    className={cn(
                      "flex-1 rounded-[6px] transition-colors duration-300",
                      getOpacityForCount(count)
                    )}
                    title={staff.name !== "-" ? `${staff.name}: ${count} appts on ${last14Days[j].dateStr}` : undefined}
                  />
                ))}
              </div>
            ))}
            
            {/* X Axis - Dates */}
            <div className="flex gap-[6px] justify-between mt-2">
              {last14Days.map((day, i) => (
                <div key={i} className="flex-1 flex justify-center">
                  <span className={cn(
                    "text-[10px] font-medium",
                    i === 13 ? "text-adu-neon" : "text-adu-text-muted"
                  )}>
                    {day.dayNum}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function BookingEngagementWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-card border border-border rounded-xl p-6 h-full min-h-[380px] animate-pulse flex flex-col justify-between", className)}>
      <div className="flex items-start justify-between mb-8">
        <div className="flex flex-col gap-2">
          <div className="w-40 h-6 bg-muted rounded" />
          <div className="w-48 h-4 bg-muted/60 rounded" />
        </div>
        <div className="w-8 h-8 rounded-full bg-muted" />
      </div>
      
      {/* Legend */}
      <div className="flex gap-4 mb-8">
        {[1,2,3,4].map(i => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 bg-muted rounded-[3px]" />
            <div className="w-10 h-3 bg-muted rounded" />
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 flex flex-col gap-2">
        <div className="flex justify-between mb-2 ml-14">
          {[1,2,3,4,5,6,7].map(i => (
            <div key={i} className="w-6 h-3 bg-muted rounded" />
          ))}
        </div>
        {[1,2,3,4,5].map(i => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-10 h-3 bg-muted rounded" />
            <div className="flex-1 flex justify-between">
              {Array.from({length: 14}).map((_, j) => (
                <div key={j} className="w-5 h-5 rounded-[4px] bg-muted/50" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
