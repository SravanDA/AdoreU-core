"use client"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export interface AnalyticsMetric {
  id: string
  label: string
  value: string
  trend?: number
  format?: "currency" | "number" | "percentage"
}

export interface AnalyticsSummaryCardsProps {
  metrics: AnalyticsMetric[]
}

export function AnalyticsSummaryCards({ metrics }: AnalyticsSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {metrics.map((metric) => (
        <Card key={metric.id} className="bg-adu-surface border-adu-border p-5">
          <div className="flex flex-col gap-1">
            <span className="text-caption1 text-adu-text-secondary">{metric.label}</span>
            <div className="flex items-end justify-between">
              <span className="text-lg tracking-tight font-medium text-adu-text">{metric.value}</span>
              {metric.trend !== undefined && (
                <span
                  className={cn(
                    "text-caption1 font-medium mb-1",
                    metric.trend > 0 ? "text-adu-success/70" : metric.trend < 0 ? "text-adu-critical/70" : "text-adu-text-muted"
                  )}
                >
                  {metric.trend > 0 ? "+" : ""}
                  {metric.trend}%
                </span>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}
