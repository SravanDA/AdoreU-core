"use client"

import { ScoredOpportunity } from "@/domains/intelligence/types/action-engine.types"
import { ArrowRight, Phone, MessageCircle, CalendarPlus } from "lucide-react"

interface OneThingProps {
  opportunity: ScoredOpportunity | null
  onActionClick: (opp: ScoredOpportunity) => void
}

export function OneThing({ opportunity, onActionClick }: OneThingProps) {
  if (!opportunity) {
    return (
      <div className="p-8 md:p-12">
        <h2 className="text-[26px] md:text-[34px] font-light text-white leading-[1.3] tracking-tight">
          Everything is healthy. Focus on delivering a great experience today.
        </h2>
      </div>
    )
  }

  const actType = opportunity.details.recommendedAction.type
  let ActionIcon = ArrowRight
  if (actType === "call") ActionIcon = Phone
  if (actType === "whatsapp") ActionIcon = MessageCircle
  if (actType === "book") ActionIcon = CalendarPlus

  return (
    <div className="p-8 md:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="max-w-2xl">
        <h2 className="text-[26px] md:text-[34px] font-light text-white leading-[1.25] tracking-tight mb-3">
          {opportunity.title}
        </h2>
        <p className="text-[15px] text-white/50 leading-relaxed max-w-xl">
          {opportunity.description}
        </p>
      </div>

      <button
        onClick={() => onActionClick(opportunity)}
        className="group flex items-center justify-between gap-4 bg-white text-black h-12 px-6 hover:bg-gray-200 transition-colors rounded-none w-full md:w-auto shrink-0"
      >
        <span className="text-[13px] font-semibold pl-1">
          {opportunity.details.recommendedAction.label}
        </span>
        <ActionIcon className="w-4 h-4 opacity-70" />
      </button>
    </div>
  )
}

export function OneThingSkeleton() {
  return (
    <div className="mb-12 border-b border-white/[0.04] pb-10 relative overflow-hidden">
      {/* Label */}
      <div className="h-2 w-16 bg-transparent border border-white/[0.06] adu-shimmer rounded-none mb-6" />

      {/* Headline */}
      <div className="max-w-2xl space-y-3 mb-3">
        <div className="h-8 w-3/4 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-8 w-1/2 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Sub-description */}
      <div className="space-y-2 mt-4">
        <div className="h-3 w-2/3 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        <div className="h-3 w-1/3 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>
    </div>
  )
}
