"use client"

// AdoreU — Opportunity Matrix
// Question: "What should I act on, and in what order?"
// Design: 2×2 quadrant grid. High ROI × Low Effort = top-left (green).

import { useMemo, useState } from "react"
import type { Opportunity } from "../../types/business.types"

interface Props {
  opportunities: Opportunity[]
}

type Quadrant = "quick_wins" | "big_bets" | "easy_fills" | "skip"

function classify(opp: Opportunity): Quadrant {
  const highROI = opp.potentialRevenue >= 2000
  const lowEffort = opp.difficulty === "easy"
  
  if (highROI && lowEffort) return "quick_wins"
  if (highROI && !lowEffort) return "big_bets"
  if (!highROI && lowEffort) return "easy_fills"
  return "skip"
}

const QUADRANT_CONFIG = {
  quick_wins: { label: "Quick Wins", sublabel: "High ROI · Low Effort", color: 'var(--adu-positive)', bg: "var(--surface)" },
  big_bets:   { label: "Big Bets",   sublabel: "High ROI · High Effort", color: "var(--primary)", bg: "var(--surface)" },
  easy_fills: { label: "Easy Fills", sublabel: "Low ROI · Quick",        color: 'var(--adu-warning)', bg: "var(--surface)" },
  skip:       { label: "Later",      sublabel: "Low ROI · High Effort",  color: "color-mix(in srgb, var(--foreground) 20%, transparent)", bg: "color-mix(in srgb, var(--foreground) 1%, transparent)" },
} as const

export function OpportunityMatrix({ opportunities }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const result: Record<Quadrant, Opportunity[]> = {
      quick_wins: [],
      big_bets: [],
      easy_fills: [],
      skip: [],
    }
    for (const opp of opportunities) {
      result[classify(opp)].push(opp)
    }
    return result
  }, [opportunities])

  const quadrants: Quadrant[] = ["quick_wins", "big_bets", "easy_fills", "skip"]

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-8">
        What should I act on first?
      </p>

      {opportunities.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-adu-border bg-adu-surface">
          <p className="text-[14px] text-adu-text-muted font-light">
            No open opportunities right now. AdoreU is continuously scanning your data for growth.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {quadrants.map((q) => {
            const config = QUADRANT_CONFIG[q]
            const opps = grouped[q]
            return (
              <div
                key={q}
                className="rounded-xl border border-adu-border p-5 min-h-[120px]"
                style={{ background: config.bg }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 rounded-full" style={{ background: config.color }} />
                  <span className="text-[11px] font-medium uppercase tracking-[0.15em]" style={{ color: config.color }}>
                    {config.label}
                  </span>
                  <span className="text-[10px] text-adu-text/20 ml-auto">{config.sublabel}</span>
                </div>

                {opps.length === 0 ? (
                  <p className="text-[12px] text-adu-text/20 font-light">None right now</p>
                ) : (
                  <div className="space-y-2.5">
                    {opps.map((opp) => (
                      <button
                        key={opp.id}
                        onClick={() => setExpanded(expanded === opp.id ? null : opp.id)}
                        className="w-full text-left group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] text-adu-text-secondary font-medium group-hover:text-adu-text transition-colors leading-snug">
                            {opp.title}
                          </span>
                          <span className="text-[13px] font-medium tabular-nums shrink-0 ml-3" style={{ color: config.color }}>
                            ₹{opp.potentialRevenue.toLocaleString("en-IN")}
                          </span>
                        </div>
                        {expanded === opp.id && (
                          <div className="mt-2 flex items-center gap-3 animate-in fade-in duration-200">
                            <span className="text-[11px] text-adu-text/30 tabular-nums">
                              {opp.confidence}% confidence
                            </span>
                            <span className="text-[12px] font-medium px-3 py-1 rounded-md bg-adu-surface-hover text-adu-text-secondary hover:bg-adu-surface-hover transition-colors cursor-pointer">
                              {opp.cta}
                            </span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
