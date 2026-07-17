"use client"

import { useMemo } from "react"
import { cn } from "@/lib/utils"

interface PaceFlowProps {
  earned: number
  target: number
  className?: string
}

export function PaceFlow({ earned, target, className }: PaceFlowProps) {
  const isAhead = earned >= target
  const diff = earned - target
  const absDiff = Math.abs(diff)

  const { glowColor, strokeColor, label } = useMemo(() => {
    // If within ₹500, consider it "on track"
    if (Math.abs(diff) < 500) {
      return {
        glowColor: "rgba(255, 255, 255, 0.05)",
        strokeColor: "rgba(255, 255, 255, 0.4)",
        label: "Tracking with today's pace"
      }
    }
    
    if (isAhead) {
      return {
        glowColor: "rgba(74, 222, 128, 0.15)", // adu-positive
        strokeColor: "rgba(74, 222, 128, 0.8)",
        label: "Ahead of pace"
      }
    }

    return {
      glowColor: "rgba(251, 191, 36, 0.15)", // adu-warning
      strokeColor: "rgba(251, 191, 36, 0.8)",
      label: `Likely ₹${(absDiff / 1000).toFixed(1)}K below today's target`
    }
  }, [diff, isAhead])

  // A smooth wave path
  const waveD = "M0,16 Q15,8 30,16 T60,16 T90,16 T120,16"

  return (
    <div className={cn("flex flex-col items-end justify-center gap-1 w-[120px]", className)}>
      <div className="relative w-full h-[32px] overflow-hidden rounded-sm">
        {/* Expected pace line */}
        <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-white/10" />
        
        <svg
          viewBox="0 0 120 32"
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="ribbon-glow" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={glowColor} />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          
          <path
            d={waveD}
            fill="url(#ribbon-glow)"
            stroke="none"
            style={{ 
              transform: `translateY(${isAhead ? '-4px' : diff < -500 ? '4px' : '0px'})`,
              transition: "transform 1s ease-in-out"
            }}
          />

          {/* The flowing energy stroke */}
          <path
            className="ribbon-flow"
            d={waveD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeDasharray="40 80"
            style={{ 
              transform: `translateY(${isAhead ? '-4px' : diff < -500 ? '4px' : '0px'})`,
              transition: "transform 1s ease-in-out"
            }}
          />
        </svg>
      </div>
      <span className={cn(
        "text-[10px] whitespace-nowrap",
        isAhead ? "text-adu-positive/80" : diff < -500 ? "text-adu-warning/80" : "text-adu-text-muted"
      )}>
        {label}
      </span>
    </div>
  )
}
