"use client"

import { cn } from "@/lib/utils"
import type { FloorData } from "../../types/owner-today.types"

interface ChairCanvasProps {
  floor: FloorData
  className?: string
}

export function ChairCanvas({ floor, className }: ChairCanvasProps) {
  // Only count staff who are physically present
  const activeStaff = floor.staff.filter(s => s.status !== "off_duty" && s.status !== "absent")
  const totalChairs = activeStaff.length
  const occupiedCount = floor.inService.length
  
  // Create an array representing the chairs
  // We fill occupied first, then available
  const chairs = Array.from({ length: totalChairs }, (_, i) => {
    return i < occupiedCount ? "occupied" : "available"
  })

  if (totalChairs === 0) return null

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {chairs.map((status, i) => (
        <div
          key={i}
          className={cn(
            "w-5 h-5 rounded-sm transition-all duration-700",
            status === "occupied" 
              ? "bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.15)] scale-100" 
              : "bg-white/5 border border-white/10 scale-95"
          )}
        />
      ))}
    </div>
  )
}
