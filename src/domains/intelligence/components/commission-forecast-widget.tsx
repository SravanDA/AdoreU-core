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
    <Card className="col-span-1 border-border/50 bg-card">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-foreground">Commission Forecast (30 Days)</CardTitle>
          <div className="p-1.5 bg-muted/60 rounded-md text-muted-foreground border border-border/40">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <CardDescription className="text-xs text-muted-foreground">Projected payroll liability based on upcoming bookings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-xl font-medium tracking-tight text-foreground">
            ${data.totalProjectedLiability.toFixed(2)}
          </h2>
        </div>
        <div className="mt-4 space-y-2">
          {data.staffBreakdown.length > 0 ? (
            data.staffBreakdown.map((staff) => (staff.projectedCommission > 0 && (
              <div key={staff.staffId} className="flex justify-between items-center text-sm border-b border-border/40 pb-2 last:border-0">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Banknote className="h-3.5 w-3.5 text-muted-foreground" />
                  {staff.staffName}
                </span>
                <span className="font-medium text-foreground">${staff.projectedCommission.toFixed(2)}</span>
              </div>
            )))
          ) : (
            <p className="text-xs text-muted-foreground mt-2">No upcoming commission liabilities.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
