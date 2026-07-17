"use client"

import { cn } from "@/lib/utils"
import type { FloorWaiting } from "../../types/owner-today.types"

interface QueuePulseProps {
  waiting: FloorWaiting[]
  className?: string
}

export function QueuePulse({ waiting, className }: QueuePulseProps) {
  if (waiting.length === 0) return null

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {waiting.map((w, i) => {
        const isLongWait = w.waitingMinutes > 15
        return (
          <div
            key={w.id || i}
            className={cn(
              "w-2 h-2 rounded-full",
              isLongWait ? "bg-adu-critical urgency-pulse-fast shadow-[0_0_8px_rgba(248,113,113,0.6)]" : "bg-adu-warning urgency-pulse shadow-[0_0_8px_rgba(251,191,36,0.4)]"
            )}
            style={{ animationDelay: `${i * 200}ms` }}
          />
        )
      })}
    </div>
  )
}
