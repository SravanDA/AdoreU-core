"use client"

// AdoreU — Revenue Ring
// Clean, precise circular progress ring for realized revenue.

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Odometer } from "./odometer"

interface RevenueOrbProps {
  earned: number
  target: number
  narrative?: string
  size?: "sm" | "lg"
  className?: string
}

export function RevenueOrb({ earned, target, narrative, size = "lg", className }: RevenueOrbProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0)
  const progress = target > 0 ? Math.min((earned / target) * 100, 100) : 0

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedProgress(progress), 100)
    return () => clearTimeout(timer)
  }, [progress])

  const isLarge = size === "lg"
  const orbSize = isLarge ? 180 : 110
  const strokeWidth = isLarge ? 5 : 3.5
  const radius = (orbSize - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (animatedProgress / 100) * circumference

  return (
    <div className={cn("relative flex flex-col items-center", className)}>
      {/* Ring */}
      <div className="relative" style={{ width: orbSize, height: orbSize }}>
        <svg
          width={orbSize}
          height={orbSize}
          viewBox={`0 0 ${orbSize} ${orbSize}`}
          className="-rotate-90"
        >
          {/* Track */}
          <circle
            cx={orbSize / 2}
            cy={orbSize / 2}
            r={radius}
            fill="none"
            stroke="#1e2026"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <circle
            cx={orbSize / 2}
            cy={orbSize / 2}
            r={radius}
            fill="none"
            stroke="#6366f1"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-[1.2s] ease-out"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Odometer
            value={earned}
            prefix="₹"
            className={cn(
              "font-medium tracking-tight text-white font-mono",
              isLarge ? "text-[32px]" : "text-[20px]"
            )}
          />
          {isLarge && target > 0 && (
            <span className="text-[10px] font-mono uppercase text-zinc-400 mt-1">
              {Math.round(progress)}% of target
            </span>
          )}
        </div>
      </div>

      {/* Narrative */}
      {narrative && (
        <p className="text-[12px] text-zinc-400 mt-4 text-center max-w-xs">{narrative}</p>
      )}
    </div>
  )
}
