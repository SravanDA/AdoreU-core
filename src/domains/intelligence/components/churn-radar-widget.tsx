"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Users } from "lucide-react"

interface ChurnRadarWidgetProps {
  data: Array<{
    healthStatus: string
    customerCount: number
    revenueAtRisk: number
  }>
}

export function ChurnRadarWidget({ data }: ChurnRadarWidgetProps) {
  const atRisk = data.find(d => d.healthStatus === 'at_risk') || { customerCount: 0, revenueAtRisk: 0 }
  const overdue = data.find(d => d.healthStatus === 'overdue') || { customerCount: 0, revenueAtRisk: 0 }
  const lost = data.find(d => d.healthStatus === 'lost') || { customerCount: 0, revenueAtRisk: 0 }

  const totalAtRiskRevenue = atRisk.revenueAtRisk + overdue.revenueAtRisk + lost.revenueAtRisk
  const totalAtRiskCount = atRisk.customerCount + overdue.customerCount + lost.customerCount

  return (
    <Card className="col-span-1  border-adu-critical bg-gradient-to-br from-rose-50/50 to-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-adu-critical">Churn Radar</CardTitle>
          <div className="p-2 bg-adu-critical/10 rounded-full text-adu-critical">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <CardDescription>Lifetime revenue from at-risk and overdue clients</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-xl tracking-tight font-medium tracking-tight text-adu-text">
            ${totalAtRiskRevenue.toFixed(2)}
          </h2>
        </div>
        <p className="text-xs text-adu-critical font-medium mt-1">Across {totalAtRiskCount} customers</p>

        <div className="mt-4 space-y-2">
          {totalAtRiskCount > 0 ? (
            <>
              {atRisk.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-adu-border pb-2">
                  <span className="text-adu-text-secondary flex items-center gap-2">
                    <Users className="h-3 w-3 text-adu-warning" />
                    At Risk
                  </span>
                  <span className="font-medium text-adu-text">
                    {atRisk.customerCount} (${atRisk.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {overdue.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-adu-border pb-2">
                  <span className="text-adu-text-secondary flex items-center gap-2">
                    <Users className="h-3 w-3 text-adu-warning" />
                    Overdue
                  </span>
                  <span className="font-medium text-adu-text">
                    {overdue.customerCount} (${overdue.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {lost.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-adu-border pb-2">
                  <span className="text-adu-text-secondary flex items-center gap-2">
                    <Users className="h-3 w-3 text-adu-critical" />
                    Lost
                  </span>
                  <span className="font-medium text-adu-text">
                    {lost.customerCount} (${lost.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground mt-2">All customers are active and healthy!</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
