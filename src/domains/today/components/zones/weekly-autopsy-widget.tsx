"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { TrendingDown, Calendar, Zap, ArrowUpRight } from "lucide-react"
import { getWeeklyAutopsyAction } from "@/domains/scheduling/actions/revenue-pulse.actions"
import { useWorkspace } from "@/lib/workspace-context"
import { GlassCard } from "../signature/glass-card"

export function WeeklyAutopsyWidget() {
  const { workspace } = useWorkspace()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadAutopsy = async () => {
      const res = await getWeeklyAutopsyAction()
      if (res.success && res.data) {
        setData(res.data)
      }
      setLoading(false)
    }
    loadAutopsy()
  }, [])

  if (loading) {
    return <div className="h-44 rounded-xl border border-[#1f2026] bg-[#0e1014] animate-pulse" />
  }

  if (!data) return null

  return (
    <GlassCard className="p-4 md:p-5 flex flex-col justify-between" hoverable={false}>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-zinc-400" />
            <h3 className="text-[13px] font-medium tracking-tight text-zinc-200">
              Weekly Revenue Performance
            </h3>
          </div>
          <span className="text-[10px] font-mono uppercase bg-[#181920] border border-[#272832] px-2 py-0.5 rounded text-zinc-400">
            Last 7 Days
          </span>
        </div>

        {/* 2-Column Metric Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[#14151b] rounded border border-rose-500/20 p-3">
            <span className="text-[10px] text-rose-400 font-mono uppercase block mb-1">
              Unbooked Opportunity
            </span>
            <div className="text-[18px] font-semibold text-rose-300 font-mono">
              {workspace.currency}{(data.totalGapCost || 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">
              Worst: {data.worstDay || "N/A"} ({workspace.currency}{(data.worstDayCost || 0).toLocaleString()})
            </div>
          </div>

          <div className="bg-[#14151b] rounded border border-emerald-500/20 p-3">
            <span className="text-[10px] text-emerald-400 font-mono uppercase block mb-1">
              Auto Recovered
            </span>
            <div className="text-[18px] font-semibold text-emerald-300 font-mono">
              {workspace.currency}{(data.autoRecovered || 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" /> Automated slot fills
            </div>
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="pt-3 border-t border-[#1e2026] flex items-center justify-between">
        <div className="flex items-center gap-4 text-[12px]">
          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">Utilization</span>
            <span className="font-mono text-zinc-200 font-medium">{data.utilization}%</span>
          </div>
          <div className="h-5 w-px bg-[#1e2026]" />
          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">Peak Day</span>
            <span className="font-mono text-zinc-200 font-medium">{data.bestDay}</span>
          </div>
        </div>

        <button className="px-2.5 py-1 text-[11px] font-medium border border-[#272832] bg-[#16171d] hover:bg-[#20212b] text-zinc-300 hover:text-white rounded transition-colors flex items-center gap-1.5">
          <Calendar className="w-3 h-3 text-zinc-400" />
          <span>Dead Zones</span>
          <ArrowUpRight className="w-3 h-3 text-zinc-400" />
        </button>
      </div>
    </GlassCard>
  )
}
