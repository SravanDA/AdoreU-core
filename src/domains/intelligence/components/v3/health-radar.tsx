"use client"

// AdoreU — Business Health Radar
// Question: "Which parts of my business are strong, and which are weak?"
// Design: 6-axis radar chart. Current vs Previous. Tap to reveal.

import { useState, useMemo } from "react"
import type { BusinessFitnessDimension, BusinessFitnessInsight } from "../../types/business.types"

interface Props {
  dimensions: BusinessFitnessDimension[]
  biggestGain: BusinessFitnessInsight | null
  biggestRisk: BusinessFitnessInsight | null
}

const AXIS_LABELS: Record<string, string> = {
  Relationships: "Relationships",
  Rebooking: "Rebooking",
  Team: "Team",
  Reputation: "Reputation",
  "Revenue Quality": "Revenue",
  Operations: "Operations",
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function buildPolygon(scores: number[], cx: number, cy: number, maxR: number) {
  const step = 360 / scores.length
  return scores
    .map((score, i) => {
      const r = (score / 100) * maxR
      const { x, y } = polarToCartesian(cx, cy, r, i * step)
      return `${x},${y}`
    })
    .join(" ")
}

export function HealthRadar({ dimensions, biggestGain, biggestRisk }: Props) {
  const [selectedAxis, setSelectedAxis] = useState<number | null>(null)

  const cx = 150
  const cy = 150
  const maxR = 110
  const size = 300

  const currentScores = useMemo(() => dimensions.map((d) => d.currentScore), [dimensions])
  const previousScores = useMemo(() => dimensions.map((d) => d.previousScore), [dimensions])
  const currentPoly = useMemo(() => buildPolygon(currentScores, cx, cy, maxR), [currentScores])
  const previousPoly = useMemo(() => buildPolygon(previousScores, cx, cy, maxR), [previousScores])

  const step = 360 / dimensions.length
  const rings = [25, 50, 75, 100]

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-16 lg:px-24">
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-8">
        Where am I strong? Where am I weak?
      </p>

      <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
        {/* Radar SVG */}
        <div className="shrink-0 relative">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {/* Grid Rings */}
            {rings.map((pct) => (
              <circle
                key={pct}
                cx={cx}
                cy={cy}
                r={(pct / 100) * maxR}
                fill="none"
                stroke="color-mix(in srgb, var(--foreground) 4%, transparent)"
                strokeWidth={1}
              />
            ))}

            {/* Axis Lines */}
            {dimensions.map((_, i) => {
              const end = polarToCartesian(cx, cy, maxR, i * step)
              return (
                <line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={end.x}
                  y2={end.y}
                  stroke="color-mix(in srgb, var(--foreground) 6%, transparent)"
                  strokeWidth={1}
                />
              )
            })}

            {/* Previous Polygon */}
            <polygon
              points={previousPoly}
              fill="color-mix(in srgb, var(--foreground) 3%, transparent)"
              stroke="color-mix(in srgb, var(--foreground) 12%, transparent)"
              strokeWidth={1}
              strokeDasharray="4 3"
            />

            {/* Current Polygon */}
            <polygon
              points={currentPoly}
              fill="var(--surface)"
              stroke='var(--adu-positive)'
              strokeWidth={1.5}
              style={{
                filter: "(0 0 6px var(--surface))",
                transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            />

            {/* Axis Labels + Dots */}
            {dimensions.map((dim, i) => {
              const labelR = maxR + 20
              const { x, y } = polarToCartesian(cx, cy, labelR, i * step)
              const dotPos = polarToCartesian(cx, cy, (dim.currentScore / 100) * maxR, i * step)
              const isSelected = selectedAxis === i
              const label = AXIS_LABELS[dim.name] || dim.name

              return (
                <g key={dim.name}>
                  {/* Interactive dot */}
                  <circle
                    cx={dotPos.x}
                    cy={dotPos.y}
                    r={isSelected ? 5 : 3.5}
                    fill={isSelected ? 'var(--adu-positive)' : "var(--background)"}
                    stroke='var(--adu-positive)'
                    strokeWidth={1}
                    className="cursor-pointer transition-all duration-200"
                    onClick={() => setSelectedAxis(isSelected ? null : i)}
                    style={{ filter: isSelected ? "(0 0 6px var(--surface))" : "none" }}
                  />
                  {/* Label */}
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isSelected ? "color-mix(in srgb, var(--foreground) 80%, transparent)" : "color-mix(in srgb, var(--foreground) 30%, transparent)"}
                    fontSize={10}
                    fontWeight={600}
                    className="cursor-pointer select-none uppercase"
                    letterSpacing="0.08em"
                    onClick={() => setSelectedAxis(isSelected ? null : i)}
                  >
                    {label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Detail Panel */}
        <div className="flex-1 min-w-0">
          {selectedAxis !== null ? (
            <AxisDetail dim={dimensions[selectedAxis]} />
          ) : (
            <div className="space-y-6">
              {biggestGain && (
                <InsightRow type="gain" insight={biggestGain} />
              )}
              {biggestRisk && (
                <InsightRow type="risk" insight={biggestRisk} />
              )}
              {!biggestGain && !biggestRisk && (
                <p className="text-[14px] text-adu-text-muted font-light">
                  All dimensions are balanced. Tap any axis to explore details.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function AxisDetail({ dim }: { dim: BusinessFitnessDimension }) {
  const delta = dim.currentScore - dim.previousScore
  const deltaColor = delta > 0 ? 'var(--adu-positive)' : delta < 0 ? 'var(--adu-critical)' : "color-mix(in srgb, var(--foreground) 40%, transparent)"
  const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`

  return (
    <div className="animate-in fade-in duration-300">
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-2">
        {dim.name}
      </p>
      <div className="flex items-baseline gap-3">
        <span className="text-[40px] font-light text-adu-text tabular-nums tracking-tight">
          {dim.currentScore}
        </span>
        <span className="text-[14px] font-medium tabular-nums" style={{ color: deltaColor }}>
          {deltaLabel} vs last period
        </span>
      </div>
      {/* Mini bar */}
      <div className="h-[3px] bg-adu-surface-hover rounded-full overflow-hidden mt-4 w-full max-w-xs relative">
        <div
          className="absolute inset-y-0 left-0 w-full rounded-full origin-left"
          style={{
            transform: `scaleX(${dim.currentScore / 100})`,
            background: dim.currentScore >= 70 ? 'var(--adu-positive)' : dim.currentScore >= 40 ? 'var(--adu-warning)' : 'var(--adu-critical)',
            transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </div>
    </div>
  )
}

function InsightRow({ type, insight }: { type: "gain" | "risk"; insight: BusinessFitnessInsight }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-2 h-2 rounded-full shrink-0 mt-1.5"
        style={{
          background: type === "gain" ? 'var(--adu-positive)' : 'var(--adu-critical)',
          boxShadow: type === "gain" ? "0 0 6px var(--surface)" : "0 0 6px var(--surface)",
        }}
      />
      <div>
        <p className="text-[13px] font-medium text-adu-text-secondary uppercase tracking-tight">
          {type === "gain" ? "Biggest Gain" : "Biggest Risk"} · {insight.dimension}
        </p>
        <p className="text-[14px] text-adu-text/45 font-light mt-0.5 leading-relaxed">
          {insight.explanation}
        </p>
      </div>
    </div>
  )
}
