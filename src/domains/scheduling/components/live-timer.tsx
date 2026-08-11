"use client"

import { useEffect, useState } from "react"
import { differenceInMinutes } from "date-fns"
import { cn } from "@/lib/utils"
import { Activity } from "lucide-react"

export function LiveTimer({ startedAt, className }: { startedAt: Date | string, className?: string }) {
  const [minutes, setMinutes] = useState(() => differenceInMinutes(new Date(), new Date(startedAt)))

  useEffect(() => {
    const start = new Date(startedAt)
    const interval = setInterval(() => {
      setMinutes(differenceInMinutes(new Date(), start))
    }, 60000)
    
    return () => clearInterval(interval)
  }, [startedAt])

  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  
  const formatted = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`

  return (
    <div className={cn("flex items-center gap-1 text-[10px] font-medium text-adu-success bg-adu-success/10 px-1.5 py-0.5 rounded-full whitespace-nowrap", className)}>
      <Activity className="w-3 h-3 animate-pulse" />
      <span>{formatted}</span>
    </div>
  )
}
