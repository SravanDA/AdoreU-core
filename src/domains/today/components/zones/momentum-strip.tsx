import type { PulseData, MissionData } from "../../types/owner-today.types"
import { DayArc } from "../signature/day-arc"
import { ServedCounter } from "../signature/served-counter"
import { cn } from "@/lib/utils"

interface MomentumStripProps {
  data: {
    pulse: PulseData
    mission: MissionData
  }
  className?: string
}

export function MomentumStrip({ data, className }: MomentumStripProps) {
  const { pulse, mission } = data
  const dayArc = mission.dayArcData
  const total = dayArc.served + dayArc.remaining

  return (
    <div className={cn("flex flex-col md:flex-row items-center justify-between gap-6 adu-elevated rounded-3xl p-6 px-8", className)}>
      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
        <ServedCounter served={dayArc.served} total={total} />
        <div className="text-sm text-white/40 max-w-[100px] leading-tight">
          appointments<br/>served
        </div>
      </div>
      
      <div className="w-full md:w-auto flex justify-center">
        <DayArc openingHour={9} closingHour={20} />
      </div>
      
      <div className="text-right w-full md:w-auto flex md:block items-center justify-between md:justify-end">
        <div className="text-sm text-white/40 md:mb-1 block md:hidden">earned today</div>
        <div className="text-2xl md:text-3xl font-medium text-white tracking-tight">
          ₹{pulse.revenueEarned.toLocaleString('en-IN')}
        </div>
        <div className="text-sm text-white/40 hidden md:block">earned today</div>
      </div>
    </div>
  )
}

export function MomentumStripSkeleton() {
  return (
    <div className="flex items-center justify-between adu-elevated rounded-3xl p-6 px-8 h-[100px]">
      <div className="flex items-center gap-4">
        <div className="w-20 h-14 rounded adu-shimmer" />
        <div className="w-24 h-8 rounded adu-shimmer" />
      </div>
      <div className="w-40 h-8 rounded adu-shimmer hidden md:block" />
      <div className="w-24 h-12 rounded adu-shimmer" />
    </div>
  )
}

export function MomentumStripEmpty() {
  return <MomentumStripSkeleton />
}
