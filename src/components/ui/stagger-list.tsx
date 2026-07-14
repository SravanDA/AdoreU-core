"use client"

import { useRef, useEffect, ReactNode } from "react"
import { gsap } from "gsap"
import { luxuryEase, luxuryDuration } from "@/lib/motion"

interface StaggerContainerProps {
  children?: ReactNode
  className?: string
  delay?: number
}

export function StaggerContainer({ children, className, delay = 0 }: StaggerContainerProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const items = ref.current.querySelectorAll(":scope > *")
    if (!items.length) return
    gsap.fromTo(
      items,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: luxuryDuration.fluid, ease: luxuryEase.ease, stagger: luxuryDuration.stagger, delay, overwrite: true }
    )
  }, [delay])

  return <div ref={ref} className={className}>{children}</div>
}

interface StaggerItemProps {
  children?: ReactNode
  className?: string
}

// StaggerItem is a transparent wrapper — animation is driven by StaggerContainer on its direct children
export function StaggerItem({ children, className }: StaggerItemProps) {
  return <div className={className}>{children}</div>
}
