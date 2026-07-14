import { cn } from "@/lib/utils"

interface ScheduleGridSkeletonProps {
  columnCount?: number
  colWidth?: string
}

export function ScheduleGridSkeleton({ columnCount = 4, colWidth = "240px" }: ScheduleGridSkeletonProps) {
  const staffCols = Array.from({ length: columnCount }, (_, i) => i)
  const HOURS = Array.from({ length: 13 }, (_, i) => i + 8) // 8 AM to 8 PM
  
  // Exact 1:1 matches from schedule-view
  const TIME_COL_WIDTH = 56
  const HOUR_HEIGHT = 80
  const gridHeight = HOURS.length * HOUR_HEIGHT

  return (
    <div className="relative w-full h-full overflow-hidden bg-adu-background flex flex-col">
      <div className="absolute inset-0 flex items-center justify-center z-50">
        <p className="text-body text-adu-text-secondary tracking-widest uppercase font-semibold animate-pulse">
          Preparing the floor...
        </p>
      </div>
      {/* Column headers matching schedule-view exactly */}
      <div className="flex items-center sticky top-0 z-30 bg-adu-background py-5 border-b border-adu-border" style={{ paddingLeft: `${TIME_COL_WIDTH}px` }}>
        {/* Top-left corner spacer */}
        <div className="absolute top-0 left-0 bottom-0 bg-adu-background z-40 border-b border-adu-border" style={{ width: `${TIME_COL_WIDTH}px` }} />
        
        {staffCols.map((s) => (
          <div key={s} style={{ width: colWidth }} className="flex flex-col items-center justify-center gap-2.5">
            {/* Avatar outline */}
            <div className="w-10 h-10 rounded-full border border-adu-border bg-adu-background adu-shimmer" />
            
            {/* Name/Status outline */}
            <div className="flex items-center justify-center gap-1.5 h-[14px]">
              {/* Status dot outline */}
              <div className="w-1.5 h-1.5 rounded-[20px] border border-adu-border bg-adu-background adu-shimmer" />
              {/* Name text outline */}
              <div className="w-16 h-2.5 border border-adu-border bg-adu-background adu-shimmer rounded-[20px]" />
            </div>
          </div>
        ))}
      </div>

      {/* Grid Container matching ScheduleView perfectly */}
      <div className="relative" style={{ height: `${gridHeight}px` }}>
        {/* Hour lines + labels */}
        {HOURS.map((hour, i) => (
          <div key={hour} className="absolute left-0 right-0 pointer-events-none" style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}>
            <div className="flex h-full w-full">
              {/* Sticky time column matching schedule-view */}
              <div className="flex items-start justify-end pr-3 pt-0.5 sticky left-0 bg-adu-background z-20 pointer-events-auto" style={{ width: `${TIME_COL_WIDTH}px` }}>
                <span className="text-micro text-adu-text/20 font-medium">
                  {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
                </span>
              </div>
              <div className="flex-1 border-t border-adu-border" />
            </div>
          </div>
        ))}

        {/* Column separators (vertical) */}
        {staffCols.map((_, i) => i > 0 && (
          <div
            key={`sep-${i}`}
            className="absolute top-0 bottom-0 w-px bg-adu-surface"
            style={{ left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${i})` }}
          />
        ))}

        {/* Floating Appointment Skeletons (Hollow stroke only) */}
        {staffCols.map((_, colIdx) => (
          <div key={`appt-${colIdx}`}>
            {/* Fake 1-hour appointment block outline */}
            <div 
              className="absolute border border-adu-border bg-adu-background adu-shimmer rounded-[20px] mx-[2px]"
              style={{
                top: `${((colIdx % 3) + 1) * HOUR_HEIGHT}px`, // Staggered tops
                height: `${HOUR_HEIGHT - 4}px`, // 1 hour duration
                left: `calc(${TIME_COL_WIDTH}px + ${colWidth} * ${colIdx})`,
                width: `calc(${colWidth} - 4px)`
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
