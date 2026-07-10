"use client"

import { useState } from "react"
import { ResourceHeatmapData } from "../types/resource.types"
import { Button } from "@/components/ui/button"

interface HeatmapProps {
  data: ResourceHeatmapData[]
}

type ViewMode = "daily" | "weekly" | "revenue"

export function UtilizationHeatmap({ data }: HeatmapProps) {
  const [view, setView] = useState<ViewMode>("daily")

  // Function to determine opacity based on utilization %
  // 0-20% -> white/10, 20-40% -> white/20, 40-60% -> white/35, 60-80% -> white/50, 80-100% -> white/80
  const getOpacityClass = (util: number) => {
    if (util === 0) return "bg-white/[0.02]"
    if (util <= 20) return "bg-white/[0.10]"
    if (util <= 40) return "bg-white/[0.20]"
    if (util <= 60) return "bg-white/[0.35]"
    if (util <= 80) return "bg-white/[0.50]"
    return "bg-white/[0.80]"
  }

  // Generate headers based on view
  const getHeaders = () => {
    if (data.length === 0) return []
    if (view === "daily") {
      return data[0].hourlyUtilization.map(h => {
        const hour = h.hour
        const ampm = hour >= 12 ? 'pm' : 'am'
        const h12 = hour % 12 || 12
        return `${h12}${ampm}`
      })
    }
    if (view === "weekly") {
      return data[0].dailyUtilization.map(d => d.date.substring(0, 3).toUpperCase())
    }
    return ["Revenue Generated", "Yield Score"]
  }

  const headers = getHeaders()

  return (
    <div className="flex flex-col bg-white/[0.01] border border-white/15">
      {/* Controls Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/15">
        <h3 className="text-body font-medium text-white tracking-wide">Resource Heatmap</h3>
        <div className="flex bg-white/[0.04] p-1">
          {(["daily", "weekly", "revenue"] as const).map((m) => (
            <Button
              key={m}
              onClick={() => setView(m)}
              className={`px-4 py-1.5 text-micro uppercase tracking-widest font-bold transition-colors ${
                view === m 
                  ? "bg-white text-black" 
                  : "text-white/60 hover:text-white"
              }`}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header Row */}
          <div className="flex items-center px-6 py-4 border-b border-white/15 bg-white/[0.02]">
            <div className="w-48 shrink-0">
              <span className="text-micro uppercase tracking-widest font-bold text-white/40">Resource</span>
            </div>
            <div className="flex-1 flex gap-1">
              {headers.map((h, i) => (
                <div key={i} className="flex-1 text-center">
                  <span className="text-micro uppercase tracking-widest font-bold text-white/40">{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Rows */}
          <div className="flex flex-col">
            {data.map((row, i) => (
              <div 
                key={row.resourceId} 
                className={`flex items-center px-6 py-4 hover:bg-white/[0.02] transition-colors ${
                  i !== data.length - 1 ? "border-b border-white/15" : ""
                }`}
              >
                <div className="w-48 shrink-0 flex flex-col gap-0.5">
                  <span className="text-caption font-medium text-white truncate pr-4">{row.resourceName}</span>
                  <span className="text-micro uppercase tracking-widest text-adu-text-secondary">
                    {row.displayType.replace("_", " ")}
                  </span>
                </div>
                
                <div className="flex-1 flex gap-1 h-10">
                  {view === "daily" && row.hourlyUtilization.map((h, j) => (
                    <div 
                      key={j} 
                      className={`flex-1 h-full transition-colors group relative ${getOpacityClass(h.utilizationPct)}`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 backdrop-blur-sm">
                        <span className="text-micro font-bold text-white">{h.utilizationPct}%</span>
                      </div>
                    </div>
                  ))}
                  
                  {view === "weekly" && row.dailyUtilization.map((d, j) => (
                    <div 
                      key={j} 
                      className={`flex-1 h-full transition-colors group relative ${getOpacityClass(d.utilizationPct)}`}
                    >
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 backdrop-blur-sm">
                        <span className="text-micro font-bold text-white">{d.utilizationPct}%</span>
                      </div>
                    </div>
                  ))}

                  {view === "revenue" && (
                    <div className="flex-1 flex items-center gap-8 pl-4">
                      {/* Revenue Bar */}
                      <div className="w-1/2 flex items-center gap-4">
                        <span className="text-body font-medium text-white w-20">${row.revenue.toLocaleString()}</span>
                        <div className="flex-1 h-2 bg-white/[0.04]">
                           <div 
                             className="h-full bg-white/50" 
                             style={{ width: `${Math.min(100, (row.revenue / 100000) * 100)}%` }} 
                           />
                        </div>
                      </div>
                      
                      {/* Yield Score */}
                      <div className="flex flex-col">
                        <span className="text-body font-medium text-white">${Math.round(row.revenue / 300).toLocaleString()}/hr</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <span className="text-white/40 text-caption">No resources available.</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Legend */}
      {view !== "revenue" && data.length > 0 && (
        <div className="flex items-center gap-6 px-6 py-4 border-t border-white/15">
          <span className="text-micro uppercase tracking-widest font-bold text-white/40">Utilization</span>
          <div className="flex items-center gap-4">
            {[
              { label: "0-20%", class: "bg-white/[0.10]" },
              { label: "20-40%", class: "bg-white/[0.20]" },
              { label: "40-60%", class: "bg-white/[0.35]" },
              { label: "60-80%", class: "bg-white/[0.50]" },
              { label: "80-100%", class: "bg-white/[0.80]" }
            ].map(l => (
              <div key={l.label} className="flex items-center gap-2">
                <div className={`w-3 h-3 ${l.class}`} />
                <span className="text-micro uppercase tracking-widest text-white/40">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
