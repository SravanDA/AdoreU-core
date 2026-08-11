"use client"

import { GlowCard } from "@/components/ui/glow-card"
import { LucideIcon } from "lucide-react"
import { formatCurrency, formatNumber } from "@/lib/utils/formatters"

export interface SummaryMetric {
  label: string
  value: number
  type: 'currency' | 'number' | 'percentage'
  icon?: LucideIcon
}

interface ReportSummaryCardsProps {
  metrics: SummaryMetric[]
}

export function ReportSummaryCards({ metrics }: ReportSummaryCardsProps) {
  if (!metrics || metrics.length === 0) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {metrics.map((metric, i) => {
        let displayValue = ""
        if (metric.type === 'currency') displayValue = formatCurrency(metric.value)
        else if (metric.type === 'percentage') displayValue = `${metric.value.toFixed(1)}%`
        else displayValue = formatNumber(metric.value)

        return (
          <div key={i} className="flex flex-col justify-start py-4">
            <div className="flex items-center gap-2 text-adu-text-secondary/60 mb-2">
              <span className="text-[11px] font-medium tracking-[0.15em] uppercase">{metric.label}</span>
            </div>
            <div className="text-[40px] leading-none font-medium tracking-[-0.03em] text-foreground">
              {displayValue}
            </div>
          </div>
        )
      })}
    </div>
  )
}
