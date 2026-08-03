import { LucideIcon, ArrowUpRight, ArrowDownRight, Maximize2 } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface StatTileProps {
  icon: LucideIcon
  label: string
  value: string | number
  trend?: {
    value: number
    direction: "up" | "down"
    text: string
  }
  href?: string
  className?: string
}

export function StatTile({ icon: Icon, label, value, trend, href, className }: StatTileProps) {
  return (
    <div className={cn("flex flex-col bg-adu-surface/50 border border-foreground/5 rounded-[24px] p-6 justify-between h-[180px] ", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-adu-border/60 flex items-center justify-center text-adu-text-secondary">
            <Icon className="w-4 h-4" />
          </div>
          <span className="text-[14px] font-medium text-adu-text-secondary">{label}</span>
        </div>
        
        {href && (
          <Link href={href} className="text-[13px] text-adu-text-secondary hover:text-adu-text transition-colors flex items-center gap-1">
            View all
            <Maximize2 className="w-3 h-3" />
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-1.5 mt-auto">
        <span className="text-3xl font-semibold text-adu-text tracking-tight leading-none">
          {value}
        </span>
        
        {trend && (
          <div className="flex items-center gap-2 mt-1">
            <div className={cn(
              "flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-medium tracking-wide uppercase",
              trend.direction === "up" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
            )}>
              {trend.direction === "up" ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
              {trend.value}%
            </div>
            <span className="text-xs text-adu-text-muted font-medium">{trend.text}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function StatTileSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col bg-adu-surface/50 border border-foreground/5 rounded-[24px] p-6 justify-between h-[180px] ", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full adu-shimmer" />
          <div className="w-16 h-4 rounded adu-shimmer" />
        </div>
      </div>
      <div className="flex flex-col gap-2 mt-auto">
        <div className="w-24 h-8 rounded adu-shimmer" />
        <div className="w-32 h-3 rounded adu-shimmer mt-1" />
      </div>
    </div>
  )
}
