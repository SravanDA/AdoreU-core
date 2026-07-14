"use client"

// AdoreU — Customer Health Funnel
// Question: "How healthy is my customer base?"
// Design: Vertical funnel with proportional widths. Green→Amber→Red.

import { useMemo } from "react"

interface Props {
  funnel: {
    new: number
    active: number
    healthy: number
    atRisk: number
    overdue: number
    lost: number
  }
  vipCount: number
}

const STAGES = [
  { key: "active",  label: "Active",  color: "#4ADE80" },
  { key: "healthy", label: "Healthy", color: "#34D399" },
  { key: "new",     label: "New",     color: "#3B82F6" },
  { key: "atRisk",  label: "At Risk", color: "#FBBF24" },
  { key: "overdue", label: "Overdue", color: "#F97316" },
  { key: "lost",    label: "Lost",    color: "#EF4444" },
] as const

export function CustomerFunnel({ funnel, vipCount }: Props) {
  const total = useMemo(
    () => funnel.new + funnel.active + funnel.healthy + funnel.atRisk + funnel.overdue + funnel.lost,
    [funnel]
  )

  const stages = useMemo(() => {
    const values: Record<string, number> = {
      active: funnel.active,
      healthy: funnel.healthy,
      new: funnel.new,
      atRisk: funnel.atRisk,
      overdue: funnel.overdue,
      lost: funnel.lost,
    }
    return STAGES.map((s) => ({
      ...s,
      count: values[s.key] || 0,
      pct: total > 0 ? (values[s.key] || 0) / total : 0,
    })).filter((s) => s.count > 0)
  }, [funnel, total])

  return (
    <div className="w-full px-6 py-12 md:px-16 md:py-14 lg:px-24">
      <div className="flex items-baseline justify-between mb-6">
        <p className="text-[10px] font-semibold text-adu-text/25 uppercase tracking-[0.2em]">
          How healthy is my customer base?
        </p>
        {vipCount > 0 && (
          <span className="text-[11px] font-semibold text-[#A78BFA]/70 uppercase tracking-wider">
            {vipCount} VIPs
          </span>
        )}
      </div>

      {total === 0 ? (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-adu-border bg-adu-surface">
          <p className="text-[14px] text-adu-text-muted font-light">
            Customer data is still building. Check back after your first week of operations.
          </p>
        </div>
      ) : (
        <>
          {/* Hero number */}
          <div className="mb-8">
            <span className="text-[36px] md:text-[42px] font-light text-adu-text tabular-nums tracking-tight">
              {total.toLocaleString("en-IN")}
            </span>
            <span className="text-[13px] text-adu-text/30 ml-3">total customers</span>
          </div>

          {/* Funnel bars */}
          <div className="space-y-2">
            {stages.map((stage) => (
              <div key={stage.key} className="flex items-center gap-4">
                <span className="text-[11px] text-adu-text/30 font-semibold w-16 text-right uppercase tracking-wide shrink-0">
                  {stage.label}
                </span>
                <div className="flex-1 h-[20px] relative">
                  <div
                    className="h-full rounded-sm origin-left"
                    style={{
                      width: `${Math.max(stage.pct * 100, 2)}%`,
                      background: stage.color,
                      opacity: 0.7,
                      transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                </div>
                <span className="text-[13px] text-adu-text-secondary font-medium tabular-nums w-10 text-right shrink-0">
                  {stage.count}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
