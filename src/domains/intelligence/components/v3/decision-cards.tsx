"use client"

// AdoreU — Decision Cards
// Question: "What does AdoreU recommend I do, and why?"
// Design: Stack of 1-3 recommendation cards with confidence + CTA.

import { useState } from "react"
import { executeRecommendationAction } from "../../actions/apex.actions"
import type { IntelligenceRecommendation } from "../../types/pipeline.types"
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react"

interface Props {
  recommendations: IntelligenceRecommendation[]
}

export function DecisionCards({ recommendations }: Props) {
  const top = recommendations.slice(0, 3)

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-8">
        Recommended Decisions
      </p>

      {top.length === 0 ? (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-adu-border bg-adu-surface">
          <div className="w-2 h-2 rounded-full bg-pulse-green" style={{ boxShadow: "0 0 6px var(--surface)" }} />
          <p className="text-[14px] text-adu-text-muted font-light">
            No pending decisions. You're on top of everything.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {top.map((rec) => (
            <RecommendationCard key={rec.id} rec={rec} />
          ))}
        </div>
      )}
    </div>
  )
}

function RecommendationCard({ rec }: { rec: IntelligenceRecommendation }) {
  const [showWhy, setShowWhy] = useState(false)
  const [executing, setExecuting] = useState(false)
  const [executed, setExecuted] = useState(false)

  const handleExecute = async () => {
    setExecuting(true)
    const result = await executeRecommendationAction(rec.id, rec.execution?.intent, rec.execution?.payload)
    setExecuting(false)
    setExecuted(true)
    
    if (result.success && result.data?.redirectUrl) {
      window.location.href = result.data.redirectUrl // Using window.location.href since we might not have router here easily, or we can use next/navigation
    }
  }

  const confidencePct = rec.explainability.confidence / 100
  const impactValue = rec.explainability.financialImpact

  return (
    <div className={`rounded-xl border p-5 md:p-6 transition-all duration-300 ${
      executed 
        ? "border-adu-border/20 bg-pulse-green/[0.02]" 
        : "border-adu-border bg-foreground/[0.015] hover:border-adu-border"
    }`}>
      <div className="flex flex-col md:flex-row md:items-start gap-4">
        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-[16px] md:text-[18px] font-medium text-adu-text/85 leading-snug">
            {rec.title}
          </h3>

          {/* Metrics row */}
          <div className="flex flex-wrap items-center gap-4 mt-3">
            {impactValue && impactValue > 0 && (
              <span className="text-[13px] font-medium text-pulse-green tabular-nums">
                +₹{impactValue.toLocaleString("en-IN")}
              </span>
            )}
            <ConfidenceRing pct={confidencePct} />
            <span className="text-[11px] text-adu-text/25 uppercase tracking-tight">
              {rec.timeHorizon}
            </span>
          </div>

          {/* Expandable "Why?" */}
          <button
            onClick={() => setShowWhy(!showWhy)}
            className="flex items-center gap-1 mt-3 text-[12px] text-adu-text/30 hover:text-adu-text-secondary transition-colors"
          >
            Why this?
            {showWhy ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showWhy && (
            <div className="mt-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
              <p className="text-[13px] text-adu-text/45 font-light leading-relaxed">
                {rec.narrative.explanation}
              </p>
              {rec.narrative.coachingNote && (
                <p className="text-[12px] text-lavender/60 font-light leading-relaxed italic">
                  {rec.narrative.coachingNote}
                </p>
              )}
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="shrink-0">
          {executed ? (
            <span className="text-[13px] text-pulse-green font-medium">Done ✓</span>
          ) : (
            <button
              onClick={handleExecute}
              disabled={executing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-adu-neon text-white border-transparent text-adu-text-inverse text-[13px] font-medium hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {executing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                rec.execution.intent === "unavailable" ? "View Details" : "Execute"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ConfidenceRing({ pct }: { pct: number }) {
  const size = 20
  const r = 7
  const circ = 2 * Math.PI * r
  const fill = circ * pct
  const color = pct >= 0.7 ? 'var(--adu-positive)' : pct >= 0.4 ? 'var(--adu-warning)' : 'var(--adu-critical)'

  return (
    <div className="flex items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="color-mix(in srgb, var(--foreground) 6%, transparent)" strokeWidth={2} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[11px] text-adu-text/30 tabular-nums">{Math.round(pct * 100)}%</span>
    </div>
  )
}
