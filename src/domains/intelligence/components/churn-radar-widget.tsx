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
    <Card className="col-span-1 border-border/50 bg-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-foreground">Churn Radar</CardTitle>
          <div className="p-1.5 bg-rose-500/10 rounded-md text-rose-400 border border-rose-500/20">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <CardDescription className="text-xs text-muted-foreground">Lifetime revenue from at-risk and overdue clients</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-xl font-medium tracking-tight text-foreground">
            ${totalAtRiskRevenue.toFixed(2)}
          </h2>
        </div>
        <p className="text-xs text-rose-400 font-medium mt-1">Across {totalAtRiskCount} customers</p>

        <div className="mt-4 space-y-2">
          {totalAtRiskCount > 0 ? (
            <>
              {atRisk.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-border/40 pb-2">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3 text-amber-400" />
                    At Risk
                  </span>
                  <span className="font-medium text-foreground">
                    {atRisk.customerCount} (${atRisk.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {overdue.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-border/40 pb-2">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3 text-amber-400" />
                    Overdue
                  </span>
                  <span className="font-medium text-foreground">
                    {overdue.customerCount} (${overdue.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {lost.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Users className="h-3 w-3 text-rose-400" />
                    Lost
                  </span>
                  <span className="font-medium text-foreground">
                    {lost.customerCount} (${lost.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">No churn risk detected. All accounts are healthy.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
