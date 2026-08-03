"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { TrendingDown, TrendingUp, Calendar, Zap } from "lucide-react"
import { getWeeklyAutopsyAction } from "@/domains/scheduling/actions/revenue-pulse.actions"
import { useWorkspace } from "@/lib/workspace-context"
import { Button } from "@/components/ui/button"

export function WeeklyAutopsyWidget() {
  const { workspace } = useWorkspace()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Only show this on Mondays for MVP, or we can just show it for the demo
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
    return <div className="h-48 rounded-[24px] border border-adu-border bg-adu-surface animate-pulse" />
  }

  if (!data) return null // Feature off or error

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-[24px] border border-[#5C45FD]/20 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-950/10 dark:to-purple-950/10 p-6 shadow-sm"
    >
      <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#5C45FD]/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#5C45FD]/10 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-[#5C45FD]" />
            </div>
            <h3 className="font-semibold text-adu-text">Weekly Revenue Performance</h3>
          </div>
          <span className="text-[10px] font-bold tracking-wider uppercase bg-white dark:bg-zinc-800 border border-adu-border px-2 py-1 rounded-full text-adu-text-secondary">
            Last Week
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-3 border border-red-100 dark:border-red-900/30">
            <span className="text-[11px] text-red-500 font-medium uppercase tracking-wider block mb-1">Capacity Optimization Opportunity</span>
            <div className="text-xl font-bold text-red-600 dark:text-red-400">
              {workspace.currency}{(data.totalGapCost / 100).toLocaleString()}
            </div>
            <div className="text-[10px] text-adu-text-muted mt-1">
              Worst day: {data.worstDay} ({workspace.currency}{(data.worstDayCost / 100).toLocaleString()})
            </div>
          </div>
          
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-3 border border-emerald-100 dark:border-emerald-900/30">
            <span className="text-[11px] text-emerald-500 font-medium uppercase tracking-wider block mb-1">Recovered</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {workspace.currency}{(data.autoRecovered / 100).toLocaleString()}
            </div>
            <div className="text-[10px] text-adu-text-muted mt-1 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-500" /> Auto-recovered by system
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-[11px] text-adu-text-muted block">Utilization</span>
              <span className="text-sm font-semibold text-adu-text">{data.utilization}%</span>
            </div>
            <div className="h-6 w-px bg-adu-border" />
            <div>
              <span className="text-[11px] text-adu-text-muted block">Best Day</span>
              <span className="text-sm font-semibold text-adu-text">{data.bestDay}</span>
            </div>
          </div>
          <Button variant="outline" size="sm" className="h-8 text-xs font-medium border-[#5C45FD]/30 text-[#5C45FD] hover:bg-[#5C45FD]/10">
            <Calendar className="w-3.5 h-3.5 mr-1.5" />
            View Dead Zones
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
