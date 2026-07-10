"use client"

import { AlertTriangle, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BottleneckBannerProps {
  title: string
  description: string
  revenueRecovery?: number
}

export function ResourceBottleneckBanner({ title, description, revenueRecovery }: BottleneckBannerProps) {
  return (
    <div className="w-full bg-transparent border border-white/15 rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/30 transition-colors relative overflow-hidden group">
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-adu-critical" />

      <div className="flex items-start gap-4 z-10">
        <div className="w-10 h-10 rounded-full bg-adu-critical/10 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4 text-adu-critical" />
        </div>
        <div className="flex flex-col gap-1">
          <h4 className="text-body font-medium text-white tracking-wide">{title}</h4>
          <p className="text-caption text-adu-text-secondary leading-relaxed max-w-2xl">{description}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 z-10 shrink-0">
        {revenueRecovery && (
          <div className="flex flex-col gap-1">
            <span className="text-micro uppercase tracking-widest font-bold text-adu-positive flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Potential Recovery
            </span>
            <span className="text-body1 font-medium text-white">${revenueRecovery.toLocaleString()} / mo</span>
          </div>
        )}
        <Button className="bg-white hover:bg-gray-200 transition-colors h-10 px-6 text-micro uppercase tracking-wider font-bold rounded-full !">
          View Analysis
        </Button>
      </div>
    </div>
  )
}
