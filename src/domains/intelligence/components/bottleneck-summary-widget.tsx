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
      <Card className=" border-adu-critical bg-gradient-to-br from-rose-50/50 to-white">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-adu-critical">Primary Bottleneck</CardTitle>
            <div className="p-2 bg-adu-critical/10 rounded-full text-adu-critical">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription>Highest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-lg tracking-tight font-medium tracking-tight text-adu-text truncate">
              {data.bottleneckResource ? data.bottleneckResource.name : "None"}
            </h2>
          </div>
          {data.bottleneckResource && (
            <p className="text-xs text-adu-critical font-medium mt-1">Operating near capacity</p>
          )}
        </CardContent>
      </Card>
      
      <Card className=" border-adu-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-adu-text">Most Idle</CardTitle>
            <div className="p-2 bg-adu-surface rounded-full text-adu-text-muted">
              <ArrowDownCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription>Lowest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-lg tracking-tight font-medium tracking-tight text-adu-text truncate">
              {data.idleResource ? data.idleResource.name : "None"}
            </h2>
          </div>
          {data.idleResource && (
            <p className="text-xs text-adu-text-muted mt-1">Opportunity for more bookings</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
