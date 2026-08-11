"use client"

import { useState } from "react"
import { format } from "date-fns"
import { CalendarGap } from "../../services/gap-analysis.service"
import { motion, AnimatePresence } from "framer-motion"
import { Zap, BellRing, Ticket } from "lucide-react"

interface RevenuePulseOverlayProps {
  gaps: CalendarGap[]
  columns: any[] // staff array or dates array
  colWidth: string
  hourHeight: number
  timeColWidth: number
  viewMode: "day" | "week"
  currency: string
  onBookGap: (gap: CalendarGap) => void
  onFlashOffer?: (gap: CalendarGap) => void
  onWaitlist?: (gap: CalendarGap) => void
}

export function RevenuePulseOverlay({
  gaps,
  columns,
  colWidth,
  hourHeight,
  timeColWidth,
  viewMode,
  currency,
  onBookGap,
  onFlashOffer,
  onWaitlist
}: RevenuePulseOverlayProps) {
  const [hoveredGapId, setHoveredGapId] = useState<string | null>(null)

  // In week view, we don't render individual gaps easily if columns are days and we don't have staff filtering
  // For MVP, we'll focus on Day view (staff columns) as it maps perfectly to gaps
  if (viewMode === "week") {
    // Week view would render the Dead Zone Heatmap here.
    // For MVP, we'll omit the complex heatmap math and focus on day view gaps
    return null
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-[16]">
      {gaps.map((gap) => {
        // Find column index for this staff
        const colIdx = columns.findIndex(c => c.id === gap.staffId)
        if (colIdx < 0) return null

        // Calculate position
        const startHour = gap.startTime.getHours()
        const startMin = gap.startTime.getMinutes()
        
        // Assuming calendar starts at 8am (or whatever the grid uses)
        // Wait, calendar grid HOUR_HEIGHT is per hour from 0-24 in calendar-view
        // We'll match calendar-view's exact math: top = hourIdx * HOUR_HEIGHT
        const top = startHour * hourHeight + (startMin / 60) * hourHeight
        const height = (gap.durationMinutes / 60) * hourHeight
        const left = `calc(${timeColWidth}px + ${colWidth} * ${colIdx})`

        const isHovered = hoveredGapId === gap.id

        return (
          <div
            key={gap.id}
            className="absolute z-[16] px-0.5 pointer-events-auto group"
            style={{ top, height, left, width: colWidth }}
            onMouseEnter={() => setHoveredGapId(gap.id)}
            onMouseLeave={() => setHoveredGapId(null)}
          >
            <div 
              className={`w-full h-full border border-adu-critical/20 rounded-sm flex flex-col items-center transition-all duration-200 cursor-pointer overflow-hidden
                ${isHovered ? 'bg-adu-critical/10 shadow-subtle' : 'bg-adu-critical/[0.04]'}`}
              onClick={() => onBookGap(gap)}
            >
              <div className="flex-1 flex flex-col items-center justify-center min-h-[30px]">
                <span className={`text-[10px] font-medium transition-colors duration-200 ${isHovered ? 'text-adu-critical' : 'text-adu-critical/70/60'}`}>
                  {currency}{(gap.revenueCost / 100).toFixed(0)} lost
                </span>
                {isHovered && gap.durationMinutes >= 30 && (
                  <span className="text-[9px] text-adu-critical/70 mt-0.5 text-center px-1 leading-tight">
                    {gap.durationMinutes}m gap
                  </span>
                )}
              </div>
              
              {/* Hover Actions Panel - Pops out slightly if space allows */}
              <AnimatePresence>
                {isHovered && height > 60 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="w-full bg-adu-surface/95 dark:bg-adu-background/95 border-t border-adu-critical dark:border-adu-critical/30 p-1 flex items-center justify-around"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button 
                      onClick={() => onFlashOffer && onFlashOffer(gap)}
                      className="p-1.5 text-adu-critical hover:bg-adu-critical/10 dark:hover:bg-adu-critical/20 rounded-md transition-colors"
                      title="Send Flash Offer to past clients"
                    >
                      <Zap className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => onWaitlist && onWaitlist(gap)}
                      className="p-1.5 text-adu-warning hover:bg-adu-warning/10 dark:hover:bg-adu-warning/20 rounded-md transition-colors"
                      title="Notify waitlist matches"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => onBookGap(gap)}
                      className="p-1.5 text-adu-accent hover:bg-adu-accent/10 dark:hover:bg-adu-accent/20 rounded-md transition-colors"
                      title="Book slot"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function MoneyClock({ totalCost, currentRate, currency }: { totalCost: number, currentRate: number, currency: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-1.5 bg-adu-critical/10/50 dark:bg-adu-critical/10 border border-adu-critical dark:border-adu-critical/20 rounded-md">
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-adu-critical animate-pulse" />
        <span className="text-xs font-medium text-adu-critical/80 dark:text-adu-critical/70/80">
          {currency}{(currentRate / 100).toFixed(1)}/min
        </span>
      </div>
      <div className="w-px h-3 bg-adu-critical/10 dark:bg-adu-critical/30" />
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-medium text-adu-critical/70 dark:text-adu-critical/70/70">Lost Today:</span>
        <span className="text-sm font-medium text-adu-critical dark:text-adu-critical/70">
          {currency}{(totalCost / 100).toLocaleString()}
        </span>
      </div>
    </div>
  )
}
