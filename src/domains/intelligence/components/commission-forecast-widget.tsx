"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Banknote } from "lucide-react"

interface ForecastWidgetProps {
  data: {
    totalProjectedLiability: number
    staffBreakdown: Array<{
      staffId: string
      staffName: string
      projectedCommission: number
    }>
  }
}

export function CommissionForecastWidget({ data }: ForecastWidgetProps) {
  return (
    <Card className="col-span-1  border-adu-border bg-gradient-to-br from-indigo-50/50 to-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-adu-accent">Commission Forecast (30 Days)</CardTitle>
          <div className="p-2 bg-adu-accent/10 rounded-full text-adu-accent">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <CardDescription>Projected payroll liability based on upcoming bookings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-xl tracking-tight font-medium tracking-tight text-adu-text">
            ${data.totalProjectedLiability.toFixed(2)}
          </h2>
        </div>
        <div className="mt-4 space-y-2">
          {data.staffBreakdown.length > 0 ? (
            data.staffBreakdown.map((staff) => (staff.projectedCommission > 0 && (
              <div key={staff.staffId} className="flex justify-between items-center text-sm border-b border-adu-border pb-2 last:border-0">
                <span className="text-adu-text-secondary flex items-center gap-2">
                  <Banknote className="h-3 w-3 text-adu-text-muted" />
                  {staff.staffName}
                </span>
                <span className="font-medium text-adu-text">${staff.projectedCommission.toFixed(2)}</span>
              </div>
            )))
          ) : (
            <p className="text-sm text-muted-foreground mt-2">No upcoming commission liabilities.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
