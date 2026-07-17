import type { FloorData } from "../../types/owner-today.types"
import { ChairCanvas } from "../signature/chair-canvas"
import { QueuePulse } from "../signature/queue-pulse"
import { cn } from "@/lib/utils"

interface TheFloorProps {
  data: FloorData
  className?: string
}

export function TheFloor({ data, className }: TheFloorProps) {
  return (
    <div className={cn("flex flex-col gap-5 adu-elevated rounded-3xl p-6", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-white/40">The Floor</h3>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-4">
        <ChairCanvas floor={data} />
        <QueuePulse waiting={data.waiting} />
      </div>
    </div>
  )
}

export function TheFloorSkeleton() {
  return (
    <div className="adu-elevated rounded-3xl p-6 h-full min-h-[200px] flex flex-col">
      <div className="w-16 h-4 rounded adu-shimmer" />
      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-4">
        <div className="w-24 h-5 rounded adu-shimmer" />
        <div className="w-12 h-2 rounded adu-shimmer" />
      </div>
    </div>
  )
}

export function TheFloorEmpty() {
  return (
    <div className="adu-elevated rounded-3xl p-6 h-full min-h-[200px] flex flex-col items-center justify-center">
      <p className="text-sm text-white/30">Floor is closed</p>
    </div>
  )
}
