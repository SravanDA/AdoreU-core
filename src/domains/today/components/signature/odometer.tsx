"use client"

// AdoreU — Odometer
// Per-digit animated number display. Each digit rolls independently.

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface OdometerProps {
  value: number
  prefix?: string
  suffix?: string
  className?: string
  digitClassName?: string
  /** Format large numbers with commas */
  locale?: boolean
}

export function Odometer({ value, prefix, suffix, className, digitClassName, locale = true }: OdometerProps) {
  const formatted = locale ? Number(value || 0).toLocaleString("en-IN") : String(value || 0)

  return (
    <span className={cn("inline-flex items-baseline tabular-nums font-sans tracking-tight", className)}>
      {prefix && <span className="mr-0.5 select-none font-normal opacity-90">{prefix}</span>}
      <span className={cn("inline-block", digitClassName)}>{formatted}</span>
      {suffix && <span className="ml-0.5 text-[0.6em] font-normal opacity-60">{suffix}</span>}
    </span>
  )
}

