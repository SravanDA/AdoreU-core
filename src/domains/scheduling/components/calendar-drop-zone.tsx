"use client"

import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"
import { Plus } from "lucide-react"

interface CalendarDropZoneProps {
  id: string
  top: number
  left: string
  width: string
  height: number
  hour: number
  minuteOffset: number
  onClick: (e: React.MouseEvent) => void
  disabled?: boolean
}

export function CalendarDropZone({ id, top, left, width, height, hour, minuteOffset, onClick, disabled }: CalendarDropZoneProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    disabled
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "absolute group cursor-pointer z-[1]",
        disabled && "pointer-events-none"
      )}
      style={{
        top: `${top}px`,
        left,
        width,
        height: `${height}px`,
      }}
      onClick={onClick}
    >
      {/* Ghost Appointment Card / Drop Highlight */}
      <div 
        className={cn(
          "absolute top-[2px] left-[4px] right-[4px] h-[76px] rounded-[12px] border-[1.5px] border-dashed border-foreground/20 bg-foreground/[0.03] transition-all duration-300 backdrop-blur-sm flex flex-col items-center justify-center pointer-events-none z-20 shadow-[0_8px_30px_rgb(0,0,0,0.12)]",
          isOver ? "opacity-100 bg-adu-accent/10 border-adu-accent" : "opacity-0 group-hover:opacity-100 group-hover:-translate-y-[2px]"
        )}
      >
        <div className="flex items-center gap-2 text-foreground/80">
          <Plus className="w-4 h-4" />
          <span className="text-[13px] font-semibold tracking-wide">
            {isOver ? "Drop to Move" : "New Booking"}
          </span>
        </div>
        <span className="text-[11px] text-foreground/50 font-medium tracking-wider mt-1">
          {hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour)}:{minuteOffset === 0 ? "00" : minuteOffset.toString().padStart(2, '0')} {hour >= 12 ? "PM" : "AM"}
        </span>
      </div>
    </div>
  )
}
