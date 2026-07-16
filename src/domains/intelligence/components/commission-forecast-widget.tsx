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
    <Card className="col-span-1 shadow-sm border-gray-100 bg-gradient-to-br from-indigo-50/50 to-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-indigo-900">Commission Forecast (30 Days)</CardTitle>
          <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <CardDescription>Projected payroll liability based on upcoming bookings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            ${data.totalProjectedLiability.toFixed(2)}
          </h2>
        </div>
        <div className="mt-4 space-y-2">
          {data.staffBreakdown.length > 0 ? (
            data.staffBreakdown.map((staff) => (staff.projectedCommission > 0 && (
              <div key={staff.staffId} className="flex justify-between items-center text-sm border-b border-indigo-50 pb-2 last:border-0">
                <span className="text-slate-600 flex items-center gap-2">
                  <Banknote className="h-3 w-3 text-slate-400" />
                  {staff.staffName}
                </span>
                <span className="font-medium text-slate-800">${staff.projectedCommission.toFixed(2)}</span>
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
