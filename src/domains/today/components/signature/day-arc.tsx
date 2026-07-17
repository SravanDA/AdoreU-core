"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

interface DayArcProps {
  className?: string
  openingHour?: number
  closingHour?: number
}

export function DayArc({ className, openingHour = 9, closingHour = 20 }: DayArcProps) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    // Update every minute
    const interval = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(interval)
  }, [])

  const currentHour = now.getHours() + now.getMinutes() / 60
  
  // Constrain between opening and closing
  const boundedHour = Math.max(openingHour, Math.min(currentHour, closingHour))
  const totalHours = closingHour - openingHour
  const progressPercent = ((boundedHour - openingHour) / totalHours) * 100

  return (
    <div className={cn("flex flex-col justify-center w-full min-w-[150px] max-w-[200px] h-[32px]", className)}>
      <div className="relative w-full h-[2px] bg-white/10 rounded-full mt-2">
        {/* The filled progress */}
        <div 
          className="absolute left-0 top-0 h-full bg-white/40 rounded-full"
          style={{ width: `${progressPercent}%`, transition: "width 60s linear" }}
        />
        {/* The current time dot */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_4px_rgba(255,255,255,0.8)]"
          style={{ left: `${progressPercent}%`, transition: "left 60s linear" }}
        />
      </div>
      
      {/* Labels */}
      <div className="flex items-center justify-between text-[10px] text-adu-text-muted mt-1 relative">
        <span>{openingHour > 12 ? openingHour - 12 : openingHour} {openingHour >= 12 ? 'PM' : 'AM'}</span>
        
        <span 
          className="absolute top-0 -translate-x-1/2 text-white/80"
          style={{ left: `${progressPercent}%`, transition: "left 60s linear" }}
        >
          {format(now, "h:mm a")}
        </span>
        
        <span>{closingHour > 12 ? closingHour - 12 : closingHour} {closingHour >= 12 ? 'PM' : 'AM'}</span>
      </div>
    </div>
  )
}
