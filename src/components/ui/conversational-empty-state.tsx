"use client"

import { ReactNode } from "react"
import { motion } from "framer-motion"
import { luxuryPhysics } from "@/lib/motion"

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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={luxuryPhysics.slow}
      className="flex flex-col items-center justify-center p-12 text-center max-w-md mx-auto h-full min-h-[300px]"
    >
      {icon && (
        <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/40 mb-6">
          {icon}
        </div>
      )}
      <h3 className="text-[17px] font-medium text-white tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-[14px] text-white/50 leading-relaxed mb-8">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center justify-center h-10 px-5 rounded-full text-[13px] font-semibold bg-white hover:bg-gray-200 transition-colors !"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  )
}
