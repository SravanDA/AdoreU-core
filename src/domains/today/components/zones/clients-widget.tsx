import { MoreVertical } from "lucide-react"
import Link from "next/link"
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
  
  // Calculate percentages for the mini chart
  // Prevent division by zero
  const safeTotal = Math.max(1, total)
  const returningPct = Math.round((returning / safeTotal) * 100)
  const newPct = Math.round((newThisMonth / safeTotal) * 100)
  const vipPct = Math.round((vip / safeTotal) * 100)

  return (
    <div className={cn("flex flex-col bg-card border border-border rounded-xl p-6 h-full", className)}>
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-medium text-foreground tracking-tight">Clients</h3>
            <span className="text-sm text-muted-foreground">Total active clients</span>
          </div>
          
          <Link href="/clients" className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-muted/20">
            <MoreVertical className="w-5 h-5" />
          </Link>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-[40px] font-bold text-foreground tracking-tight leading-none">
            {total.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-8">
        <div className="flex gap-2 h-[80px] items-end">
          {/* Returning Clients - largest typically */}
          <div className="flex flex-col gap-2 flex-1 relative group">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-adu-surface-hover border border-adu-border px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
              <span className="text-[12px] text-adu-text-secondary block mb-0.5">Returning clients</span>
              <span className="text-[14px] font-medium text-adu-text">{returning.toLocaleString('en-IN')}</span>
            </div>
            <div 
              className="w-full bg-adu-border/60 rounded-t-xl rounded-b-md border border-foreground/[0.05]" 
              style={{ height: `${Math.max(10, returningPct)}%` }} 
            />
            <div className="flex justify-between items-center px-1">
              <span className="text-[12px] font-medium text-adu-text-secondary">{returningPct}%</span>
            </div>
          </div>
          
          {/* New this month */}
          <div className="flex flex-col gap-2 w-[35%] relative group">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-adu-surface-hover border border-adu-border px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
              <span className="text-[12px] text-adu-text-secondary block mb-0.5">New this month</span>
              <span className="text-[14px] font-medium text-adu-text">{newThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div 
              className="w-full bg-adu-neon rounded-t-xl rounded-b-md" 
              style={{ height: `${Math.max(10, newPct)}%` }} 
            />
            <div className="flex justify-between items-center px-1">
              <span className="text-[12px] font-medium text-adu-text-secondary">{newPct}%</span>
            </div>
          </div>
          
          {/* VIP Clients */}
          <div className="flex flex-col gap-2 w-[25%] relative group">
            <div className="absolute -top-10 right-0 bg-adu-surface-hover border border-adu-border px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
              <span className="text-[12px] text-adu-text-secondary block mb-0.5">VIP clients</span>
              <span className="text-[14px] font-medium text-adu-text">{vip.toLocaleString('en-IN')}</span>
            </div>
            <div 
              className="w-full bg-foreground/10 rounded-t-xl rounded-b-md border border-foreground/[0.05]" 
              style={{ height: `${Math.max(10, vipPct)}%` }} 
            />
            <div className="flex justify-end px-1">
              <span className="text-[12px] font-medium text-adu-text-secondary">{vipPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ClientsWidgetSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("bg-card border border-border rounded-xl p-6 flex flex-col justify-between h-full animate-pulse", className)}>
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="w-24 h-6 bg-muted rounded" />
            <div className="w-32 h-4 bg-muted/60 rounded" />
          </div>
          <div className="w-8 h-8 rounded-full bg-muted" />
        </div>
        <div className="w-24 h-10 bg-muted rounded mt-2" />
      </div>

      <div className="flex flex-col gap-3 mt-8">
        <div className="flex gap-2 h-[80px] items-end">
          <div className="w-full bg-muted/40 rounded-t-xl rounded-b-md h-[80%]" />
          <div className="w-[35%] bg-muted/60 rounded-t-xl rounded-b-md h-[40%]" />
          <div className="w-[25%] bg-muted/30 rounded-t-xl rounded-b-md h-[15%]" />
        </div>
        <div className="flex justify-between px-1">
          <div className="w-8 h-3 bg-muted rounded" />
          <div className="w-8 h-3 bg-muted rounded" />
          <div className="w-8 h-3 bg-muted rounded" />
        </div>
      </div>
    </div>
  )
}
