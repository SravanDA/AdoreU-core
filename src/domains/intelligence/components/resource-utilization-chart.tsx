"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Layers } from "lucide-react"

interface ResourceUtilizationChartProps {
  data: {
    resources: Array<{
      id: string
      name: string
      type: string
      utilizedHours: number
      utilizationPercentage: number
    }>
  }
}

export function ResourceUtilizationChart({ data }: ResourceUtilizationChartProps) {
  const resources = data.resources || []

  return (
    <Card className="col-span-1 md:col-span-2  border-adu-border">
      <CardHeader className="bg-adu-accent/10/50 border-b">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-adu-accent" />
          <CardTitle className="text-lg font-medium tracking-tight text-adu-accent">Resource Utilization</CardTitle>
        </div>
        <CardDescription>Booked hours versus available capacity across all physical assets</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {resources.length === 0 ? (
            <p className="text-sm text-center text-muted-foreground py-8">No resource data available.</p>
          ) : (
            resources.map((res) => {
              const isBottleneck = res.utilizationPercentage > 80
              const isUnderutilized = res.utilizationPercentage < 20
              
              let progressColor = "bg-adu-accent"
              if (isBottleneck) progressColor = "bg-adu-critical"
              else if (isUnderutilized) progressColor = "bg-adu-surface"

              return (
                <div key={res.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-adu-text flex items-center gap-2">
                      {res.name}
                      <span className="px-2 py-0.5 rounded-full bg-adu-surface text-adu-text-muted text-[10px] uppercase tracking-tight">
                        {res.type}
                      </span>
                    </span>
                    <span className="font-medium text-adu-text-secondary">
                      {res.utilizedHours.toFixed(1)} hrs <span className="text-xs text-adu-text-muted font-normal">({res.utilizationPercentage.toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full bg-adu-surface rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${progressColor} transition-all`} 
                      style={{ width: `${Math.min(res.utilizationPercentage, 100)}%` }} 
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
