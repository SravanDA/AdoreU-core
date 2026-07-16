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
    <Card className="col-span-1 shadow-sm border-rose-100 bg-gradient-to-br from-rose-50/50 to-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-rose-900">Churn Radar</CardTitle>
          <div className="p-2 bg-rose-100 rounded-full text-rose-600">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <CardDescription>Lifetime revenue from at-risk and overdue clients</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            ${totalAtRiskRevenue.toFixed(2)}
          </h2>
        </div>
        <p className="text-xs text-rose-600 font-medium mt-1">Across {totalAtRiskCount} customers</p>

        <div className="mt-4 space-y-2">
          {totalAtRiskCount > 0 ? (
            <>
              {atRisk.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-rose-50 pb-2">
                  <span className="text-slate-600 flex items-center gap-2">
                    <Users className="h-3 w-3 text-amber-500" />
                    At Risk
                  </span>
                  <span className="font-medium text-slate-800">
                    {atRisk.customerCount} (${atRisk.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {overdue.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-rose-50 pb-2">
                  <span className="text-slate-600 flex items-center gap-2">
                    <Users className="h-3 w-3 text-orange-500" />
                    Overdue
                  </span>
                  <span className="font-medium text-slate-800">
                    {overdue.customerCount} (${overdue.revenueAtRisk.toFixed(0)})
                  </span>
                </div>
              )}
              {lost.customerCount > 0 && (
                <div className="flex justify-between items-center text-sm border-b border-rose-50 pb-2">
                  <span className="text-slate-600 flex items-center gap-2">
                    <Users className="h-3 w-3 text-rose-500" />
                    Lost
                  </span>
                  <span className="font-medium text-slate-800">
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
