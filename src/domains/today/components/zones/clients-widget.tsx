import { Users, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { GlassCard } from "../signature/glass-card"
import { cn } from "@/lib/utils"

interface ClientStats {
  total: number
  newThisMonth: number
  returning: number
  vip: number
}

interface ClientsWidgetProps {
  data: ClientStats
  className?: string
}

export function ClientsWidget({ data, className }: ClientsWidgetProps) {
  const { total, newThisMonth, returning, vip } = data

  const safeTotal = Math.max(1, total)
  const returningPct = Math.round((returning / safeTotal) * 100)
  const newPct = Math.round((newThisMonth / safeTotal) * 100)
  const vipPct = Math.round((vip / safeTotal) * 100)

  return (
    <GlassCard className={cn("p-4 md:p-5 flex flex-col justify-between h-full", className)}>
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-zinc-400" />
            <h3 className="text-[13px] font-medium tracking-tight text-zinc-200">
              Client Directory
            </h3>
          </div>

          <Link
            href="/clients"
            className="text-zinc-400 hover:text-zinc-200 transition-colors p-1 rounded hover:bg-[#181920]"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Total Number */}
        <div className="mb-4">
          <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">TOTAL ACTIVE PROFILES</span>
          <div className="text-[28px] font-semibold tracking-tight text-white mt-0.5 tabular-nums">
            {total.toLocaleString("en-IN")}
          </div>
        </div>

        {/* Linear Segmented Distribution Track */}
        <div className="mb-4">
          <div className="h-1.5 w-full bg-[#181920] rounded-full overflow-hidden flex gap-[2px]">
            <div
              className="h-full bg-indigo-500 rounded-l-full"
              style={{ width: `${returningPct}%` }}
              title={`Returning: ${returningPct}%`}
            />
            <div
              className="h-full bg-emerald-400"
              style={{ width: `${newPct}%` }}
              title={`New: ${newPct}%`}
            />
            <div
              className="h-full bg-amber-400 rounded-r-full"
              style={{ width: `${vipPct}%` }}
              title={`VIP: ${vipPct}%`}
            />
          </div>
        </div>
      </div>

      {/* Linear Micro Breakdown Legend */}
      <div className="pt-3 border-t border-[#1e2026] grid grid-cols-3 gap-2 text-center">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
            <span>Returning</span>
          </div>
          <span className="text-[13px] font-medium text-white font-mono mt-0.5">{returning.toLocaleString("en-IN")}</span>
        </div>

        <div className="flex flex-col items-center border-x border-[#1e2026]">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>New (MTD)</span>
          </div>
          <span className="text-[13px] font-medium text-white font-mono mt-0.5">{newThisMonth.toLocaleString("en-IN")}</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span>VIP Core</span>
          </div>
          <span className="text-[13px] font-medium text-white font-mono mt-0.5">{vip.toLocaleString("en-IN")}</span>
        </div>
      </div>
    </GlassCard>
  )
}

export function ClientsWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#0e1014] border border-[#1f2026] rounded-xl p-5 flex flex-col justify-between h-full animate-pulse", className)}>
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div className="w-24 h-4 bg-zinc-800 rounded" />
          <div className="w-4 h-4 bg-zinc-800 rounded" />
        </div>
        <div className="w-20 h-7 bg-zinc-800 rounded" />
      </div>

      <div className="pt-3 border-t border-[#1e2026] grid grid-cols-3 gap-2">
        <div className="h-8 bg-zinc-800/40 rounded" />
        <div className="h-8 bg-zinc-800/40 rounded" />
        <div className="h-8 bg-zinc-800/40 rounded" />
      </div>
    </div>
  )
}
