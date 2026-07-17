"use client"

import { cn } from "@/lib/utils"

interface ServedCounterProps {
  served: number
  total: number
  className?: string
}

export function ServedCounter({ served, total, className }: ServedCounterProps) {
  return (
    <div className={cn("flex items-baseline gap-1.5", className)}>
      <span className="text-display text-adu-text">
        {served}
      </span>
      <span className="text-[20px] font-medium text-adu-text-muted pb-1">
        / {total}
      </span>
    </div>
  )
}
