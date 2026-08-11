"use client"

// AdoreU — Executive Health Ring
// Question: "How is my business doing right now?"
// Design: Apple Health-inspired concentric ring with score + status word.

import { useMemo } from "react"
import type { BusinessFitnessData, RevenueIntelligenceView, HealthStatus } from "../../types/business.types"

interface Props {
  fitness: BusinessFitnessData
  revenue: RevenueIntelligenceView
  healthStatus: HealthStatus | "at_risk"
}

const STATUS_CONFIG: Record<string, { label: string; color: string; glow: string }> = {
  excellent: { label: "Excellent", color: 'var(--adu-positive)', glow: "0 0 40px var(--surface)" },
  healthy:   { label: "Healthy",   color: 'var(--adu-positive)', glow: "0 0 40px var(--surface)" },
  watch:     { label: "Watch",     color: 'var(--adu-warning)', glow: "0 0 40px var(--surface)" },
  at_risk:   { label: "At Risk",   color: 'var(--adu-critical)', glow: "0 0 40px var(--surface)" },
  critical:  { label: "Critical",  color: "var(--adu-critical)", glow: "0 0 40px var(--surface)" },
}

function HealthRingSVG({ score, color, glow }: { score: number; color: string; glow: string }) {
  const size = 220
  const strokeWidth = 8
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const rotation = -90

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="color-mix(in srgb, var(--foreground) 4%, transparent)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{
            filter: `(${glow})`,
            transition: "stroke-dasharray 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </svg>

      {/* Center Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-[56px] font-light tabular-nums tracking-tight leading-none"
          style={{ color }}
        >
          {score}
        </span>
        <span className="text-[11px] text-adu-text/30 font-medium uppercase tracking-[0.2em] mt-1">
          out of 100
        </span>
      </div>
    </div>
  )
}

export function ExecutiveHealthRing({ fitness, revenue, healthStatus }: Props) {
  const config = STATUS_CONFIG[healthStatus] || STATUS_CONFIG.watch

  const forecast = useMemo(() => {
    if (revenue.expectedRevenue <= 0) return null
    return `₹${revenue.expectedRevenue.toLocaleString("en-IN")}`
  }, [revenue.expectedRevenue])

  const targetPace = useMemo(() => {
    const { current, target } = revenue.dialMetric
    if (target <= 0) return null
    const pct = Math.round((current / target) * 100)
    return { pct, label: pct >= 100 ? "On Track" : pct >= 80 ? "Close" : "Behind" }
  }, [revenue.dialMetric])

  return (
    <div className="w-full px-6 py-16 md:px-16 md:py-20 lg:px-24 flex flex-col md:flex-row items-center gap-12 md:gap-20">
      {/* Left: Ring */}
      <div className="shrink-0">
        <HealthRingSVG score={fitness.overallScore} color={config.color} glow={config.glow} />
      </div>

      {/* Right: Context */}
      <div className="flex flex-col gap-6 text-center md:text-left">
        <div>
          <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-3">
            Business Health
          </p>
          <h1
            className="text-[36px] md:text-[48px] font-light tracking-tight leading-none"
            style={{ color: config.color }}
          >
            {config.label}
          </h1>
        </div>

        {/* Executive Summary — 1 line */}
        <p className="text-[15px] md:text-[17px] font-light text-adu-text-secondary leading-relaxed max-w-lg text-wrap-pretty">
          {fitness.biggestGain?.explanation || fitness.biggestRisk?.explanation || "Business operations are running smoothly."}
        </p>

        {/* Metrics Row */}
        <div className="flex flex-wrap gap-8 mt-2">
          {forecast && (
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-adu-text/25 font-medium uppercase tracking-[0.15em]">
                7-Day Forecast
              </span>
              <span className="text-[24px] font-light text-adu-text tabular-nums tracking-tight">
                {forecast}
              </span>
            </div>
          )}
          {targetPace && (
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-adu-text/25 font-medium uppercase tracking-[0.15em]">
                Daily Target
              </span>
              <span className="text-[24px] font-light text-adu-text tabular-nums tracking-tight">
                {targetPace.pct}%
                <span className="text-[13px] text-adu-text/30 ml-2">{targetPace.label}</span>
              </span>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-adu-text/25 font-medium uppercase tracking-[0.15em]">
              Revenue Quality
            </span>
            <span className="text-[24px] font-light text-adu-text tabular-nums tracking-tight">
              {revenue.qualityScore}
              <span className="text-[13px] text-adu-text/30 ml-1">/ 100</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
