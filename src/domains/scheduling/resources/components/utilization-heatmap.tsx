"use client"

import { useState } from "react"
import { motion } from "framer-motion"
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
    if (util === 0) return "bg-adu-surface"
    if (util <= 20) return "bg-foreground/[0.10]"
    if (util <= 40) return "bg-foreground/[0.20]"
    if (util <= 60) return "bg-foreground/[0.35]"
    if (util <= 80) return "bg-foreground/[0.50]"
    return "bg-foreground/[0.80]"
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
    <div className="flex flex-col bg-adu-surface border border-adu-border">
      {/* Controls Header */}
      <div className="flex items-center justify-between p-6 border-b border-adu-border">
        <h3 className="text-body font-medium text-adu-text tracking-wide">Resource Heatmap</h3>
        <div className="flex bg-adu-surface p-1 rounded-full relative">
          {(["daily", "weekly", "revenue"] as const).map((m) => {
            const isActive = view === m;
            return (
              <button
                key={m}
                onClick={() => setView(m)}
                className={`relative px-4 py-1.5 text-micro uppercase tracking-widest font-semibold rounded-full transition-colors ${
                  isActive 
                    ? "text-adu-text-inverse" 
                    : "text-adu-text-secondary hover:text-adu-text"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="heatmap-active-tab"
                    className="absolute inset-0 bg-adu-neon text-white border-transparent  rounded-full"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10">{m}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header Row */}
          <div className="flex items-center px-6 py-4 border-b border-adu-border bg-adu-surface">
            <div className="w-48 shrink-0">
              <span className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Resource</span>
            </div>
            <div className="flex-1 flex gap-1">
              {headers.map((h, i) => (
                <div key={i} className="flex-1 text-center">
                  <span className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Rows */}
          <div className="flex flex-col">
            {data.map((row, i) => (
              <div 
                key={row.resourceId} 
                className={`flex items-center px-6 py-4 hover:bg-adu-surface-hover transition-colors ${
                  i !== data.length - 1 ? "border-b border-adu-border" : ""
                }`}
              >
                <div className="w-48 shrink-0 flex flex-col gap-0.5">
                  <span className="text-caption font-medium text-adu-text truncate pr-4">{row.resourceName}</span>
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
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-adu-background/50 backdrop-blur-sm">
                        <span className="text-micro font-semibold text-adu-text">{h.utilizationPct}%</span>
                      </div>
                    </div>
                  ))}
                  
                  {view === "weekly" && row.dailyUtilization.map((d, j) => (
                    <div 
                      key={j} 
                      className={`flex-1 h-full transition-colors group relative ${getOpacityClass(d.utilizationPct)}`}
                    >
                       <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-adu-background/50 backdrop-blur-sm">
                        <span className="text-micro font-semibold text-adu-text">{d.utilizationPct}%</span>
                      </div>
                    </div>
                  ))}

                  {view === "revenue" && (
                    <div className="flex-1 flex items-center gap-8 pl-4">
                      {/* Revenue Bar */}
                      <div className="w-1/2 flex items-center gap-4">
                        <span className="text-body font-medium text-adu-text w-20">${row.revenue.toLocaleString()}</span>
                        <div className="flex-1 h-2 bg-adu-surface">
                           <div 
                             className="h-full bg-adu-surface0" 
                             style={{ width: `${Math.min(100, (row.revenue / 100000) * 100)}%` }} 
                           />
                        </div>
                      </div>
                      
                      {/* Yield Score */}
                      <div className="flex flex-col">
                        <span className="text-body font-medium text-adu-text">${Math.round(row.revenue / 300).toLocaleString()}/hr</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <span className="text-adu-text-muted text-caption">No resources available.</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Legend */}
      {view !== "revenue" && data.length > 0 && (
        <div className="flex items-center gap-6 px-6 py-4 border-t border-adu-border">
          <span className="text-micro uppercase tracking-widest font-semibold text-adu-text-muted">Utilization</span>
          <div className="flex items-center gap-4">
            {[
              { label: "0-20%", class: "bg-foreground/[0.10]" },
              { label: "20-40%", class: "bg-foreground/[0.20]" },
              { label: "40-60%", class: "bg-foreground/[0.35]" },
              { label: "60-80%", class: "bg-foreground/[0.50]" },
              { label: "80-100%", class: "bg-foreground/[0.80]" }
            ].map(l => (
              <div key={l.label} className="flex items-center gap-2">
                <div className={`w-3 h-3 ${l.class}`} />
                <span className="text-micro uppercase tracking-widest text-adu-text-muted">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
