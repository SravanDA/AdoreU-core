"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"
import type { OperationalStatus } from "../../types/owner-today.types"

interface HealthFieldProps {
  status: OperationalStatus
  className?: string
}

export function HealthField({ status, className }: HealthFieldProps) {
  // Determine color and animation based on status
  const { color, animationClass, label } = useMemo(() => {
    switch (status) {
      case "healthy":
        return {
          color: "rgba(74, 222, 128, 0.08)", // --color-adu-positive at 8%
          animationClass: "health-breathe",
          label: "Healthy"
        }
      case "attention":
        return {
          color: "rgba(251, 191, 36, 0.10)", // --color-adu-warning at 10%
          animationClass: "health-breathe-attention",
          label: "Attention"
        }
      case "at_risk":
        return {
          color: "rgba(248, 113, 113, 0.12)", // --color-adu-critical at 12%
          animationClass: "health-still",
          label: "At Risk"
        }
    }
  }, [status])

  return (
    <div className={cn("relative w-full flex flex-col items-center justify-center pt-10 pb-6", className)}>
      {/* The Ambient Glow */}
      <div 
        className={cn(
          "pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 w-full max-w-[1200px] h-[600px] -z-10",
          animationClass
        )}
        style={{
          background: `radial-gradient(ellipse 600px 400px at 50% 30%, ${color} 0%, transparent 70%)`
        }}
      />
      
      {/* The Status Word */}
      <div className="flex flex-col items-center">
        <span className="text-[11px] uppercase tracking-[0.2em] text-adu-text-muted">
          · {label} ·
        </span>
      </div>
    </div>
  )
}
