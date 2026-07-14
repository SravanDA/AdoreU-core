"use client"

// AdoreU — Decision History
// Question: "What have I already acted on?"
// Design: Compact timeline. Max 5 items.

import type { DecisionHistoryItem } from "../../types/business.types"

interface Props {
  history: DecisionHistoryItem[]
}

export function DecisionHistory({ history }: Props) {
  if (history.length === 0) {
    return (
      <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
        <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-6">
          Recent Actions
        </p>
        <p className="text-[14px] text-adu-text/30 font-light">
          Your decision history will appear here as you take actions. Every decision builds your business intelligence.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em] mb-6">
        Recent Actions
      </p>

      <div className="space-y-0">
        {history.slice(0, 5).map((item, i) => (
          <div
            key={item.id}
            className="flex items-start gap-4 py-3 border-b border-adu-border last:border-0"
          >
            {/* Timeline dot */}
            <div className="flex flex-col items-center pt-1.5 shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-adu-surface0" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-[14px] text-adu-text-secondary font-medium leading-snug">
                {item.title}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[11px] text-adu-text/25">
                  {item.impact}
                </span>
                <span className="text-[11px] text-adu-text/20">
                  {item.completedAt}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
