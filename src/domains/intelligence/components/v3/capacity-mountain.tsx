"use client"

// AdoreU — Capacity Mountain
// Question: "Where am I wasting capacity?"
// Design: Large utilization gauge + staff callouts.

import type { TeamIntelligenceView, OperationalIntelligenceView } from "../../types/business.types"

interface Props {
  team: TeamIntelligenceView
  operations: OperationalIntelligenceView
}

function UtilizationArc({ score }: { score: number }) {
  const size = 160
  const strokeWidth = 10
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const arc = circumference * 0.75 // 270° arc
  const filled = arc * Math.min(score / 100, 1)

  const color = score >= 70 ? 'var(--adu-positive)' : score >= 40 ? 'var(--adu-warning)' : 'var(--adu-critical)'

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="color-mix(in srgb, var(--foreground) 4%, transparent)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arc} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-225 ${size / 2} ${size / 2})`}
        />
        {/* Fill */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-225 ${size / 2} ${size / 2})`}
          style={{
            filter: `(0 0 8px ${color}40)`,
            transition: "stroke-dasharray 1s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[36px] font-light text-adu-text tabular-nums tracking-tight" style={{ color }}>
          {score}%
        </span>
        <span className="text-[10px] text-adu-text/25 font-medium uppercase tracking-[0.15em]">
          Utilization
        </span>
      </div>
    </div>
  )
}

export function CapacityMountain({ team, operations }: Props) {
  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <p className="text-[10px] font-medium text-adu-text/25 uppercase tracking-[0.2em] mb-8">
        Where am I wasting capacity?
      </p>

      <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16">
        {/* Arc Gauge */}
        <div className="shrink-0">
          <UtilizationArc score={team.utilizationScore} />
        </div>

        {/* Staff Callouts */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {team.topPerformer && (
            <StaffCallout
              label="Top Performer"
              name={team.topPerformer.name}
              metric={team.topPerformer.metric}
              color='var(--adu-positive)'
            />
          )}
          {team.capacityWarning && (
            <StaffCallout
              label="Needs Balance"
              name={team.capacityWarning.name}
              metric={team.capacityWarning.metric}
              color='var(--adu-warning)'
            />
          )}
          {team.needsAttention && (
            <StaffCallout
              label="Underutilized"
              name={team.needsAttention.name}
              metric={team.needsAttention.metric}
              color='var(--adu-critical)'
            />
          )}
        </div>
      </div>

      {/* Operations row */}
      <div className="flex flex-wrap gap-6 mt-10 pt-6 border-t border-adu-border">
        <OpsStat label="Operations Score" value={`${operations.score}/100`} />
        <OpsStat label="No-Show Rate" value={`${operations.noShowRate}%`} alert={operations.noShowRate > 10} />
        <OpsStat label="Cancellation Rate" value={`${operations.cancellationRate}%`} alert={operations.cancellationRate > 15} />
        {operations.stockoutRiskCount > 0 && (
          <OpsStat label="Low Stock Items" value={`${operations.stockoutRiskCount}`} alert />
        )}
      </div>
    </div>
  )
}

function StaffCallout({ label, name, metric, color }: { label: string; name: string; metric: string; color: string }) {
  return (
    <div className="rounded-xl border border-adu-border bg-foreground/[0.015] p-4">
      <p className="text-[10px] text-adu-text/25 font-medium uppercase tracking-[0.15em] mb-2">{label}</p>
      <p className="text-[16px] font-medium text-adu-text">{name}</p>
      <p className="text-[12px] font-medium mt-0.5 tabular-nums" style={{ color }}>{metric}</p>
    </div>
  )
}

function OpsStat({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] text-adu-text/20 font-medium uppercase tracking-[0.15em]">{label}</span>
      <span className={`text-[18px] font-light tabular-nums tracking-tight ${alert ? "text-coral-red" : "text-adu-text-secondary"}`}>
        {value}
      </span>
    </div>
  )
}
