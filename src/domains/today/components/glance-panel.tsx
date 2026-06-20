// AdoreU — Glance Panel
// Fast counts. No explanations. Zero interpretation needed.
// Design: Compact list, number left, icon right.

import type { GlanceItem } from "@/domains/intelligence/types/owner-intelligence.types"
import { Star, Gift, Heart, Calendar, CreditCard, Package } from "lucide-react"

const ICON_MAP = {
  vip: Star,
  birthday: Gift,
  anniversary: Heart,
  rebook: Calendar,
  membership: CreditCard,
  package: Package,
}

interface GlancePanelProps {
  items: GlanceItem[]
}

export function GlancePanel({ items }: GlancePanelProps) {
  return (
    <div className="bg-transparent flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/[0.04] bg-white/[0.02]">
        <p className="text-[13px] font-semibold text-white uppercase tracking-widest">Today At A Glance</p>
      </div>

      {/* Items */}
      <div className="flex flex-col flex-1">
        {items.map((item) => {
          const Icon = ICON_MAP[item.icon] ?? Star
          return (
            <div
              key={item.label}
              className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.02] transition-colors cursor-pointer group"
            >
              {/* Count */}
              <div className="flex items-center gap-3">
                <span className="text-[20px] font-semibold text-white w-7 leading-none">
                  {item.count}
                </span>
                <span className="text-[13px] text-adu-text-secondary">
                  {item.label}
                </span>
              </div>
              {/* Icon */}
              <div className="w-8 h-8 rounded-none border border-white/[0.08] bg-white/[0.04] flex items-center justify-center">
                <Icon className="w-4 h-4 text-adu-text-muted" />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function GlancePanelSkeleton() {
  return (
    <div className="bg-transparent flex flex-col h-full relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/[0.04] bg-white/[0.02]">
        <div className="h-3 w-32 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
      </div>

      {/* Row twins */}
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04] last:border-b-0">
          <div className="flex items-center gap-3">
            <div className="h-4 w-6 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
            <div className="h-2 w-24 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
          </div>
          <div className="w-8 h-8 bg-transparent border border-white/[0.06] adu-shimmer rounded-none" />
        </div>
      ))}
    </div>
  )
}

