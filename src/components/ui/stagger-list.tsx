"use client"

import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface StaggerContainerProps {
  children?: ReactNode
  className?: string
  delay?: number
}

// ponytail: CSS-only stagger via nth-child animation-delay. No JS needed.
export function StaggerContainer({ children, className }: StaggerContainerProps) {
  return (
    <div className={cn("[&>*]:adu-reveal [&>*:nth-child(2)]:![animation-delay:50ms] [&>*:nth-child(3)]:![animation-delay:100ms] [&>*:nth-child(4)]:![animation-delay:150ms] [&>*:nth-child(5)]:![animation-delay:200ms] [&>*:nth-child(6)]:![animation-delay:250ms]", className)}>
      {children}
    </div>
  )
}

interface StaggerItemProps {
  children?: ReactNode
  className?: string
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return <div className={className}>{children}</div>
}
