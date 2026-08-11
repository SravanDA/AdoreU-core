"use client"

import { ReactNode } from "react"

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
  return (
    <div
      className="flex flex-col items-center justify-center p-12 text-center max-w-md mx-auto h-full min-h-[300px] adu-reveal"
    >
      {icon && (
        <div className="w-5 h-5 rounded-full bg-adu-surface border border-adu-border flex items-center justify-center text-adu-text-muted mb-6">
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
          className="flex items-center justify-center h-10 px-5 rounded-full text-[13px] font-medium bg-adu-neon text-white border-transparent hover:opacity-90 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
