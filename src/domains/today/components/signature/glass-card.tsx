"use client"

// AdoreU — Linear-Grade Card Container
// High-precision dark surface with 1px border, inset top rim light, and subtle hover reaction.

import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface GlassCardProps {
  children: ReactNode
  className?: string
  elevated?: boolean
  hoverable?: boolean
  onClick?: () => void
}

export function GlassCard({
  children,
  className,
  elevated = false,
  hoverable = false,
  onClick,
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative rounded-lg transition-colors duration-150",
        // Linear surface standard
        "bg-[#0e1014] border border-[#1e2026]",
        elevated && "shadow-[0_4px_20px_rgba(0,0,0,0.4)]",
        hoverable && "hover:border-[#2d2f38] hover:bg-[#121419] cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  )
}

