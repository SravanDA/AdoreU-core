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
      <Card className="border-border/50 bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-foreground">Primary Bottleneck</CardTitle>
            <div className="p-1.5 bg-rose-500/10 rounded-md text-rose-400 border border-rose-500/20">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription className="text-xs text-muted-foreground">Highest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-lg font-medium tracking-tight text-foreground truncate">
              {data.bottleneckResource ? data.bottleneckResource.name : "None"}
            </h2>
          </div>
          {data.bottleneckResource && (
            <p className="text-xs text-rose-400 font-medium mt-1">Operating near capacity</p>
          )}
        </CardContent>
      </Card>
      
      <Card className="border-border/50 bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-foreground">Most Idle</CardTitle>
            <div className="p-1.5 bg-muted/60 rounded-md text-muted-foreground border border-border/40">
              <ArrowDownCircle className="h-4 w-4" />
            </div>
          </div>
          <CardDescription className="text-xs text-muted-foreground">Lowest utilized resource</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline space-x-2">
            <h2 className="text-lg font-medium tracking-tight text-foreground truncate">
              {data.idleResource ? data.idleResource.name : "None"}
            </h2>
          </div>
          {data.idleResource && (
            <p className="text-xs text-muted-foreground mt-1">Opportunity for more bookings</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
