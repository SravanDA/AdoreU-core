"use client"

import { ReactNode, useRef, useEffect } from "react"
import { luxuryDuration, luxuryEase } from "@/lib/motion"
import { gsap } from "gsap"

interface ConversationalEmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  icon?: ReactNode
}

export function ConversationalEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: ConversationalEmptyStateProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(ref.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: luxuryDuration.slow, ease: luxuryEase.slow, overwrite: true })
  }, [])

  return (
    <div
      ref={ref}
      style={{ opacity: 0 }}
      className="flex flex-col items-center justify-center p-12 text-center max-w-md mx-auto h-full min-h-[300px]"
    >
      {icon && (
        <div className="w-12 h-12 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted mb-6">
          {icon}
        </div>
      )}
      <h3 className="text-[17px] font-medium text-adu-text tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-[14px] text-adu-text-secondary leading-relaxed mb-8">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center justify-center h-10 px-5 rounded-full text-[13px] font-semibold bg-adu-neon text-white border-transparent hover:opacity-90 transition-colors !"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
