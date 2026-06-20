// AdoreU — Decision Feed (Opportunities Panel)
// Max 3 opportunities. Real value. Real reason. Real action.

import type { ScoredOpportunity } from "@/domains/intelligence/types/action-engine.types"
import { TrendingUp, Users, Calendar, CreditCard, Package, ChevronRight, Star } from "lucide-react"

const ICON_MAP: Record<string, any> = {
  recover: Users,
  fill: Calendar,
  trend: TrendingUp,
  membership: CreditCard,
  package: Package,
  vip: Star,
}

interface OpportunitiesPanelProps {
  opportunities: ScoredOpportunity[]
  onActionClick?: (opp: ScoredOpportunity) => void
}

export function OpportunitiesPanel({ opportunities, onActionClick }: OpportunitiesPanelProps) {
  return (
    <div className="bg-transparent flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/[0.04] bg-white/[0.02]">
        <p className="text-[13px] font-semibold text-white uppercase tracking-widest">Decision Feed</p>
        <button className="text-[11px] text-adu-sky hover:text-white transition-colors">
          View all
        </button>
      </div>

      {/* Items */}
      {opportunities.length === 0 ? (
        <p className="text-[13px] text-adu-text-muted py-8 text-center leading-relaxed">
          No urgent actions.<br/> Everything is running smoothly.
        </p>
      ) : (
        <div className="flex flex-col flex-1">
          {opportunities.map((opp) => {
            const Icon = ICON_MAP[opp.icon] ?? TrendingUp
            return (
              <button
                key={opp.id}
                onClick={() => onActionClick?.(opp)}
                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-white/[0.02] border-b border-white/[0.04] last:border-b-0 transition-colors text-left group"
              >
                {/* Icon */}
                <div className="w-8 h-8 rounded-none bg-white/[0.05] flex items-center justify-center shrink-0 border border-white/[0.08]">
                  <Icon className="w-4 h-4 text-adu-text-secondary" />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-white leading-snug">
                    {opp.title}
                  </p>
                  {opp.description && (
                    <p className="text-[11px] text-adu-text-muted truncate">
                      {opp.description}
                    </p>
                  )}
                </div>

                {/* Chevron */}
                <ChevronRight className="w-4 h-4 text-adu-text-muted shrink-0 group-hover:text-white transition-colors" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function OpportunitiesPanelSkeleton() {
  return (
    <div className="bg-transparent flex flex-col h-full relative overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between p-6 border-b border-white/[0.04] bg-white/[0.02]">
        <div className="h-3 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* 3 opportunity row twins */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-white/[0.04] last:border-b-0">
          {/* Icon box */}
          <div className="w-8 h-8 rounded-none bg-transparent border border-white/[0.06] adu-shimmer shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            <div className="h-2 w-20 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
        </div>
      ))}
    </div>
  )
}
