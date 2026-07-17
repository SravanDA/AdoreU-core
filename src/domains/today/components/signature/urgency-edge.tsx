"use client"

import { cn } from "@/lib/utils"
import type { UrgencyLevel } from "../../types/owner-today.types"

interface UrgencyEdgeProps {
  level: UrgencyLevel
  className?: string
}

export function UrgencyEdge({ level, className }: UrgencyEdgeProps) {
  if (level === "medium") return null

  return (
    <div 
      className={cn(
        "absolute top-0 left-0 w-full h-[2px]",
        level === "critical" ? "bg-adu-critical urgency-pulse-fast shadow-[0_0_8px_rgba(248,113,113,0.6)]" : 
        level === "high" ? "bg-adu-warning urgency-pulse shadow-[0_0_8px_rgba(251,191,36,0.4)]" : "",
        className
      )} 
    />
  )
}
