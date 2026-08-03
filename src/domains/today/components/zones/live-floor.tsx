"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import type { FloorData } from "../../types/owner-today.types"

interface LiveFloorProps {
  data: FloorData
  revenue?: number
  className?: string
}

export function LiveFloor({ data, revenue = 0, className }: LiveFloorProps) {
  const [animatedRevenue, setAnimatedRevenue] = useState(revenue)

  useEffect(() => {
    if (revenue === 0) return
    let current = animatedRevenue
    const step = Math.max(Math.floor((revenue - current) / 20), 1)
    const interval = setInterval(() => {
      if (current < revenue) {
        current += step
        if (current > revenue) current = revenue
        setAnimatedRevenue(current)
      } else {
        clearInterval(interval)
      }
    }, 50)
    return () => clearInterval(interval)
  }, [revenue])

  const activeStaff = data.staff.filter(s => s.status !== "off_duty" && s.status !== "absent")

  return (
    <div className={cn("flex flex-col rounded-xl overflow-hidden", className)}>
      {/* Top Banner - Revenue Ticker & Floor Status */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between px-8 pt-8 pb-6 bg-adu-surface border border-adu-border/50 rounded-t-xl mb-2 gap-4">
        <div>
          <h2 className="text-[18px] font-semibold text-adu-text mb-1">Live Floor Heartbeat</h2>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-adu-neon opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-adu-neon"></span>
            </span>
            <span className="text-[13px] text-adu-text-secondary uppercase tracking-widest font-medium">
              {data.inService.length}/{activeStaff.length} Occupied
            </span>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-[11px] text-adu-text-muted uppercase tracking-widest font-semibold mb-1">Today's Revenue</span>
          <span className="text-[32px] font-light text-adu-text tracking-tight font-mono tabular-nums leading-none">
            ₹{animatedRevenue.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Grid of Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {activeStaff.map((staff) => {
          const appointment = data.inService.find(a => a.staffName === staff.name)
          const isInService = staff.status === "in_service" && appointment
          const isReady = staff.status === "ready"
          const isOnBreak = staff.status === "break"

          // Determine progress percentage
          let progress = 0
          let isOvertime = false
          if (isInService && appointment?.elapsedMinutes && appointment?.totalMinutes) {
            progress = (appointment.elapsedMinutes / appointment.totalMinutes) * 100
            if (progress > 100) {
              progress = 100
              isOvertime = true
            }
          }

          // Staff specific next up
          const staffNextUp = data.nextUp.filter(a => a.staffName === staff.name)

          return (
            <div 
              key={staff.name} 
              className={cn(
                "flex flex-col rounded-[20px] border p-6 relative overflow-hidden transition-all duration-500",
                isInService ? "bg-adu-surface border-adu-border/50" : 
                isOnBreak ? "bg-adu-background border-adu-border/30 opacity-70" : 
                "bg-adu-surface/30 border-adu-border/40"
              )}
            >
              {/* Ambient Glow for In-Service */}
              {isInService && (
                <div 
                  className={cn(
                    "absolute top-0 right-0 w-32 h-32 blur-[60px] rounded-full pointer-events-none opacity-20 transition-colors duration-1000",
                    isOvertime ? "bg-adu-critical" : progress > 80 ? "bg-adu-warning" : "bg-adu-neon"
                  )} 
                />
              )}

              {/* Overtime pulsing border */}
              {isOvertime && (
                <div className="absolute inset-0 border border-adu-critical/30 rounded-[20px] pointer-events-none animate-pulse" />
              )}

              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex flex-col gap-1">
                  <span className="text-[16px] font-medium text-adu-text">{staff.name}</span>
                  <div className="flex items-center gap-1.5">
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full shrink-0",
                      isInService ? "bg-adu-neon" :
                      isReady ? "bg-adu-positive" :
                      isOnBreak ? "bg-adu-warning" : "bg-foreground/10"
                    )} />
                    <span className="text-[12px] text-adu-text-secondary uppercase tracking-wider font-medium">
                      {isInService ? "In Service" : isReady ? "Available" : isOnBreak ? "On Break" : "Offline"}
                    </span>
                  </div>
                </div>

                {/* Progress Ring */}
                {isInService && appointment && (
                  <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-adu-border/50"
                        strokeWidth="3"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={cn(
                          "transition-all duration-1000 ease-out",
                          isOvertime ? "text-adu-critical" : progress > 80 ? "text-adu-warning" : "text-adu-neon"
                        )}
                        strokeWidth="3"
                        strokeDasharray={`${progress}, 100`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className={cn(
                        "text-[10px] font-bold tabular-nums",
                        isOvertime ? "text-adu-critical" : "text-adu-text"
                      )}>
                        {Math.round(progress)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Service Details */}
              <div className="flex-1 min-h-[60px] relative z-10">
                {isInService && appointment ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[14px] text-adu-text leading-tight pr-4">
                        {appointment.serviceName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] bg-foreground/5 px-2 py-0.5 rounded text-adu-text-secondary font-medium">
                        {appointment.customerName}
                      </span>
                      <span className={cn(
                        "text-[12px] tabular-nums font-medium",
                        isOvertime ? "text-adu-critical" : "text-adu-text-muted"
                      )}>
                        {appointment.statusNarrative || `${appointment.elapsedMinutes}m / ${appointment.totalMinutes}m`}
                      </span>
                    </div>
                  </div>
                ) : isReady ? (
                  <div className="flex flex-col justify-center h-full">
                    <span className="text-[13px] text-adu-text-muted italic">Chair is empty.</span>
                  </div>
                ) : isOnBreak ? (
                  <div className="flex flex-col justify-center h-full">
                    <span className="text-[13px] text-adu-warning font-medium">
                      Back at {staff.backAt || "soon"}
                    </span>
                  </div>
                ) : null}
              </div>

              {/* Next Up Strip */}
              {staffNextUp.length > 0 && (
                <div className="mt-6 pt-4 border-t border-adu-border/50 relative z-10">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-adu-text-muted font-semibold">Next Up</span>
                    {staffNextUp.map((nextAppt) => (
                      <div key={nextAppt.id} className="flex justify-between items-center bg-foreground/[0.02] px-3 py-2 rounded border border-foreground/[0.05]">
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="text-[12px] font-medium text-adu-text truncate">{nextAppt.customerName}</span>
                          <span className="text-[10px] text-adu-text-muted truncate">— {nextAppt.serviceName}</span>
                        </div>
                        <span className="text-[11px] font-mono text-adu-text-secondary shrink-0">{nextAppt.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      
      {/* Waiting Strip */}
      {data.waiting.length > 0 && (
        <div className="mt-4 px-6 py-4 border border-adu-warning/20 bg-adu-warning/[0.03] rounded-[16px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-adu-warning urgency-pulse" />
            <span className="text-[14px] font-medium text-adu-warning">
              {data.waiting.length} waiting in lobby
            </span>
          </div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar">
            {data.waiting.map(w => (
              <span key={w.id} className="text-[13px] text-adu-warning/80 whitespace-nowrap">
                {w.customerName} <span className="text-[11px] opacity-70">({w.waitingMinutes}m)</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function LiveFloorSkeleton() {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden">
      <div className="px-8 pt-8 pb-6 bg-adu-surface border border-adu-border/50 rounded-t-xl mb-2 flex justify-between">
        <div className="w-32 h-6 rounded adu-shimmer" />
        <div className="w-24 h-8 rounded adu-shimmer" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-[20px] border border-adu-border/30 p-6 min-h-[200px] flex flex-col gap-4">
            <div className="w-24 h-5 rounded adu-shimmer" />
            <div className="w-full h-4 rounded adu-shimmer" />
            <div className="w-2/3 h-4 rounded adu-shimmer mt-auto" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function TheFloorEmpty() {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden">
      <div className="px-8 pt-8 pb-6 bg-adu-surface border border-adu-border/50 rounded-xl flex items-center justify-center min-h-[160px]">
        <p className="text-[13px] text-adu-text-secondary">No staff on floor</p>
      </div>
    </div>
  )
}
