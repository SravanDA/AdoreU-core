"use client"

import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"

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
  isActive?: boolean
}

export function CalendarDropZone({ id, top, left, width, height, hour, minuteOffset, onClick, disabled, isActive }: CalendarDropZoneProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    disabled
  })

  const timeLabel = `${hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour)}:${minuteOffset === 0 ? "00" : minuteOffset.toString().padStart(2, '0')}${hour >= 12 ? "pm" : "am"}`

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
      {/* Fresha-style hover: subtle purple bar with time label */}
      <div 
        className={cn(
          "absolute inset-x-[2px] top-[1px] bottom-[1px] rounded-[4px] transition-all duration-150 flex items-center pointer-events-none z-20",
          isOver || isActive
            ? "opacity-100 bg-primary/30 border border-primary/60" 
            : "opacity-0 group-hover:opacity-100 bg-primary/15"
        )}
      >
        <span className={cn(
          "text-[11px] font-medium pl-2 transition-opacity duration-150",
          isOver ? "text-white/90" : "text-white/60"
        )}>
          {isOver ? "Drop here" : timeLabel}
        </span>
      </div>
    </div>
  )
}
