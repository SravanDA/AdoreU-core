"use client"

// AdoreU — Breathing Dot
// Operational status indicator with ambient glow.

import { cn } from "@/lib/utils"

type DotStatus = "healthy" | "attention" | "critical"

interface BreathingDotProps {
  status: DotStatus
  size?: "sm" | "md" | "lg"
  label?: string
  className?: string
}

const statusConfig = {
  healthy: {
    color: "bg-emerald-500",
    text: "text-emerald-400",
  },
  attention: {
    color: "bg-amber-500",
    text: "text-amber-400",
  },
  critical: {
    color: "bg-rose-500",
    text: "text-rose-400",
  },
} as const

const sizeConfig = {
  sm: { dot: "w-1.5 h-1.5", text: "text-[11px]" },
  md: { dot: "w-2 h-2", text: "text-[12px]" },
  lg: { dot: "w-2.5 h-2.5", text: "text-[13px]" },
} as const

export function BreathingDot({ status, size = "md", label, className }: BreathingDotProps) {
  const sc = statusConfig[status] || statusConfig.healthy
  const sz = sizeConfig[size] || sizeConfig.md

  return (
    <div className={cn("inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#121318] border border-[#1f2026]", className)}>
      <span className={cn("rounded-full shrink-0", sc.color, sz.dot)} />
      {label && (
        <span className={cn("font-medium text-zinc-300", sz.text)}>
          {label}
        </span>
      )}
    </div>
  )
}

