"use client"

import { ResourceWithAnalytics } from "../types/resource.types"
import { ArrowUpRight, ArrowDownRight, Clock, Box } from "lucide-react"

interface ResourceHubProps {
  resources: ResourceWithAnalytics[]
}

export function ResourceHub({ resources }: ResourceHubProps) {
  // Compute health metrics
  const sortedByUtil = [...resources].sort((a, b) => b.utilizationPct - a.utilizationPct)
  const sortedByYield = [...resources].sort((a, b) => b.yieldScore - a.yieldScore)
  
  const mostUtilized = sortedByUtil[0]
  const leastUtilized = sortedByUtil[sortedByUtil.length - 1]
  const highestYield = sortedByYield[0]
  const mostIdle = [...resources].sort((a, b) => b.idleHours - a.idleHours)[0]

  const healthMetrics = [
    {
      title: "Highest Yield",
      resource: highestYield,
      value: highestYield ? `$${highestYield.yieldScore}/hr` : "-",
      icon: ArrowUpRight,
      color: "text-adu-positive"
    },
    {
      title: "Most Utilized",
      resource: mostUtilized,
      value: mostUtilized ? `${mostUtilized.utilizationPct}%` : "-",
      icon: Box,
      color: "text-adu-text"
    },
    {
      title: "Least Utilized",
      resource: leastUtilized,
      value: leastUtilized ? `${leastUtilized.utilizationPct}%` : "-",
      icon: ArrowDownRight,
      color: "text-adu-warning"
    },
    {
      title: "Most Idle",
      resource: mostIdle,
      value: mostIdle ? `${mostIdle.idleHours} hrs` : "-",
      icon: Clock,
      color: "text-adu-text-secondary"
    }
  ]

  return (
    <div className="flex flex-col">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-8 mb-8">
        {healthMetrics.map((metric, idx) => {
          const Icon = metric.icon
          return (
            <div 
              key={idx} 
              className="p-6 md:p-8 flex flex-col gap-6 bg-transparent border border-adu-border rounded-[12px]"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${metric.color}`} />
                <span className="text-micro uppercase tracking-tight font-medium text-adu-text-muted">
                  {metric.title}
                </span>
              </div>
              
              {metric.resource ? (
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl tracking-tight font-light tracking-tight text-adu-text">{metric.value}</h3>
                  <span className="text-caption font-medium text-adu-text mt-1">{metric.resource.name}</span>
                  <span className="text-micro uppercase tracking-tight text-adu-text-secondary">
                    {metric.resource.displayType.replace("_", " ")}
                  </span>
                </div>
              ) : (
                <span className="text-adu-text-muted text-caption">No data</span>
              )}
            </div>
          )
        })}
      </div>

      {/* Resource List */}
      <div className="flex flex-col p-8">
        <h3 className="text-body font-medium text-adu-text tracking-tight mb-6">All Resources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {resources.map(r => (
            <div key={r.id} className="p-6 bg-transparent border border-adu-border rounded-[12px] hover:border-adu-border transition-colors flex flex-col group">
              <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col gap-1">
                  <span className="text-subheading font-medium text-adu-text">{r.name}</span>
                  <span className="text-micro uppercase tracking-tight text-adu-text-secondary">
                    {r.displayType.replace("_", " ")} • {r.location}
                  </span>
                </div>
                <div className={`px-2 py-1 text-micro uppercase tracking-tight font-medium ${
                  r.status === 'available' ? 'bg-adu-positive/10 text-adu-positive' :
                  r.status === 'maintenance' ? 'bg-adu-warning/10 text-adu-warning' :
                  'bg-foreground/[0.1] text-adu-text-secondary'
                }`}>
                  {r.status}
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-adu-border">
                <div className="flex flex-col gap-1">
                  <span className="text-micro uppercase tracking-tight font-medium text-adu-text-muted">Utilization</span>
                  <div className="flex items-center gap-2">
                    <span className="text-body1 font-medium text-adu-text">{r.utilizationPct}%</span>
                    {r.isBottleneck && <span className="text-micro text-adu-critical font-medium">HIGH</span>}
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-right">
                  <span className="text-micro uppercase tracking-tight font-medium text-adu-text-muted">Yield</span>
                  <span className="text-body1 font-medium text-adu-text">${r.yieldScore}/hr</span>
                </div>
              </div>
            </div>
          ))}

          {resources.length === 0 && (
            <div className="col-span-full py-20 flex flex-col items-center justify-center border border-adu-border border-dashed">
              <span className="text-adu-text-muted text-caption">No resources found. Create one to get started.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
