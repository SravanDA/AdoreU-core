"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useCurrency } from "@/lib/currency"
import { cn } from "@/lib/utils"

interface HeatmapProps {
  data: Array<{
    date: string
    winnerId: string | null
    winnerName: string | null
    revenue: number
  }>
  staffData: Array<{ staffId: string }>
}

const COLORS = [
  "var(--primary)", // blue-500
  "var(--adu-positive)", // emerald-500
  "var(--adu-critical)", // rose-500
  "var(--adu-warning)", // amber-500
  "var(--primary)", // purple-500
  "var(--adu-sky)", // cyan-500
  "var(--adu-rose)", // pink-500
  "var(--adu-warning)"  // orange-500
]

export function DailyLeaderHeatmap({ data, staffData }: HeatmapProps) {
  const formatCurrency = useCurrency()

  // Assign colors based on staff's rank in the total revenue data
  // so that colors perfectly match the other charts.
  const staffColors: Record<string, string> = {}
  
  staffData.forEach((staff, index) => {
    staffColors[staff.staffId] = COLORS[index % COLORS.length]
  })

  const activeDaysCount = data.filter(d => d.winnerId !== null && d.revenue > 0).length

  return (
    <Card className="h-full  border-adu-border bg-adu-surface rounded-[12px] overflow-hidden flex flex-col">
      <div className="p-6 pb-0 flex flex-col gap-1">
        <span className="text-adu-text-secondary text-sm font-medium">Active Leader Days</span>
        <span className="text-xl tracking-tight font-normal tracking-tight text-foreground">
          {activeDaysCount}+
        </span>
      </div>
      <CardContent className="p-6 flex-1 flex flex-col justify-end relative">
        <div className="flex flex-col items-center justify-center h-[200px] w-full">
          <TooltipProvider delay={100}>
            <div className="grid grid-cols-7 gap-[14px] mx-auto">
              {data.map((day, i) => {
                const isWinner = day.winnerId !== null && day.revenue > 0
                const dateObj = new Date(day.date)
                const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                
                return (
                  <Tooltip key={day.date}>
                    <TooltipTrigger
                      className={cn(
                        "w-[14px] h-[14px] rounded-full transition-all duration-300 hover:scale-125 cursor-crosshair border-0 focus:outline-none",
                        isWinner ? "-[0_0_8px_var(--surface)]" : "bg-adu-tint/[0.04]"
                      )}
                      style={isWinner ? { backgroundColor: staffColors[day.winnerId!] } : undefined}
                    />
                    <TooltipContent side="top" className="flex flex-col gap-1 p-3">
                      <span className="text-adu-text-secondary text-xs">{formattedDate}</span>
                      {isWinner ? (
                        <>
                          <span className="text-foreground font-medium text-sm">{day.winnerName}</span>
                          <span className="text-adu-text text-xs tabular-nums tracking-normal normal-case">
                            Generated {formatCurrency(day.revenue)}
                          </span>
                        </>
                      ) : (
                        <span className="text-adu-text text-sm normal-case tracking-normal">No Revenue</span>
                      )}
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </div>
          </TooltipProvider>
        </div>
      </CardContent>
    </Card>
  )
}
