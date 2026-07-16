"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, ArrowDownCircle } from "lucide-react"

interface BottleneckSummaryWidgetProps {
  data: {
    bottleneckResource: { id: string; name: string } | null
    idleResource: { id: string; name: string } | null
  }
}

export function BottleneckSummaryWidget({ data }: BottleneckSummaryWidgetProps) {
  return (
    <div className="flex flex-col gap-4 col-span-1">
      <Card className="shadow-sm border-rose-100 bg-gradient-to-br from-rose-50/50 to-white">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-rose-900">Primary Bottleneck</CardTitle>
            <div className="p-2 bg-rose-100 rounded-full text-rose-600">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription>Highest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 truncate">
              {data.bottleneckResource ? data.bottleneckResource.name : "None"}
            </h2>
          </div>
          {data.bottleneckResource && (
            <p className="text-xs text-rose-600 font-medium mt-1">Operating near capacity</p>
          )}
        </CardContent>
      </Card>
      
      <Card className="shadow-sm border-slate-200">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-700">Most Idle</CardTitle>
            <div className="p-2 bg-slate-100 rounded-full text-slate-500">
              <ArrowDownCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription>Lowest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 truncate">
              {data.idleResource ? data.idleResource.name : "None"}
            </h2>
          </div>
          {data.idleResource && (
            <p className="text-xs text-slate-500 mt-1">Opportunity for more bookings</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
