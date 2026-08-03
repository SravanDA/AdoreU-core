import type { FloorData } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"

interface TheFloorProps {
  data: FloorData
  className?: string
}

export function TheFloor({ data, className }: TheFloorProps) {
  const activeStaff = data.staff.filter(s => s.status !== "off_duty" && s.status !== "absent")

  return (
    <div className={cn("flex flex-col bg-adu-surface/50 border border-foreground/5 rounded-[24px]  overflow-hidden", className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-adu-border/50">
        <h2 className="text-[18px] font-semibold text-adu-text">The Floor</h2>
        <span className="text-[13px] text-adu-text-secondary">{data.inService.length}/{activeStaff.length} occupied</span>
      </div>
      
      {/* Staff Rows */}
      <div className="flex flex-col">
        {activeStaff.map((staff, i) => {
          const appointment = data.inService.find(a => a.staffName === staff.name)
          const isInService = staff.status === "in_service" && appointment
          const isReady = staff.status === "ready"
          const isOnBreak = staff.status === "break"
          
          return (
            <div 
              key={staff.name} 
              className={cn(
                "flex items-center gap-4 px-6 py-4 transition-colors",
                i < activeStaff.length - 1 && "border-b border-adu-border/50",
                isInService && "bg-foreground/[0.01]"
              )}
            >
              {/* Status dot */}
              <div className={cn(
                "w-2 h-2 rounded-full shrink-0",
                isInService ? "bg-adu-neon text-white border-transparent -[0_0_6px_color-mix(in srgb, var(--foreground) 30%, transparent)]" :
                isReady ? "bg-adu-positive" :
                isOnBreak ? "bg-adu-warning" : "bg-foreground/10"
              )} />
              
              {/* Staff info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-[14px] font-medium truncate",
                    isInService ? "text-adu-text" : "text-adu-text-secondary"
                  )}>
                    {staff.name}
                  </span>
                  {isOnBreak && staff.backAt && (
                    <span className="text-[12px] text-adu-warning">back {staff.backAt}</span>
                  )}
                </div>
                {isInService && appointment && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[13px] text-adu-text-secondary truncate">{appointment.customerName}</span>
                    <span className="text-[10px] text-adu-text-muted">·</span>
                    <span className="text-[13px] text-adu-text-secondary truncate">{appointment.serviceName}</span>
                    {appointment.statusNarrative && (
                      <>
                        <span className="text-[10px] text-adu-text-muted">·</span>
                        <span className={cn(
                          "text-[12px] tabular-nums",
                          appointment.statusNarrative.includes("over") ? "text-adu-critical font-medium urgency-pulse" : "text-adu-text-secondary"
                        )}>
                          {appointment.statusNarrative}
                        </span>
                      </>
                    )}
                  </div>
                )}
                {isReady && (
                  <span className="text-[13px] text-adu-positive mt-0.5 block">Available</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Waiting Strip */}
      {data.waiting.length > 0 && (
        <div className="px-6 py-4 border-t border-adu-border bg-adu-warning/[0.03]">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-adu-warning urgency-pulse" />
            <span className="text-[13px] font-medium text-adu-warning">
              {data.waiting.length} waiting
            </span>
            <span className="text-[13px] text-adu-text-secondary">
              — {data.waiting.map(w => `${w.customerName} (${w.waitingMinutes}m)`).join(", ")}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function TheFloorSkeleton() {
  return (
    <div className="flex flex-col bg-adu-surface/50 border border-foreground/5 rounded-[24px]  overflow-hidden">
      <div className="px-6 pt-6 pb-4 border-b border-adu-border/50">
        <div className="w-24 h-5 rounded adu-shimmer" />
      </div>
      <div className="flex flex-col">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-4 border-b border-adu-border/50">
            <div className="w-2 h-2 rounded-full adu-shimmer" />
            <div className="flex-1 flex flex-col gap-1.5">
              <div className="w-24 h-4 rounded adu-shimmer" />
              <div className="w-40 h-3 rounded adu-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TheFloorEmpty() {
  return (
    <div className="flex flex-col bg-adu-surface/50 border border-foreground/5 rounded-[24px]  p-6 items-center justify-center min-h-[160px]">
      <p className="text-[13px] text-adu-text-secondary">No staff on floor</p>
    </div>
  )
}
