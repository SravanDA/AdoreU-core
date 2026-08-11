"use client"

// AdoreU — Linear-Grade Station & Staff Utilization HUD
// Compact status bar for active staff, station utilization, and ongoing service progress.

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GlassCard } from "../signature/glass-card"
import type { FloorData } from "../../types/owner-today.types"
import { cn } from "@/lib/utils"
import { Clock, Coffee, ChevronDown, ChevronUp, Users } from "lucide-react"

interface StationEfficiencyHUDProps {
  data: FloorData
  className?: string
}

export function StationEfficiencyHUD({ data, className }: StationEfficiencyHUDProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<string | null>(null)

  const activeStaff = data.staff.filter((s) => s.status !== "off_duty" && s.status !== "absent")
  const inServiceCount = data.inService.length
  const totalActive = activeStaff.length
  const utilizationPct = totalActive > 0 ? Math.round((inServiceCount / totalActive) * 100) : 0

  return (
    <div className={cn("w-full flex flex-col gap-2", className)}>
      {/* Top Strip */}
      <GlassCard className="p-3 md:px-4 md:py-2.5" hoverable={false}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Utilization summary */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-zinc-400" />
              <span className="text-[13px] font-medium text-zinc-200">
                Staff & Stations
              </span>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#181920] border border-[#272832] text-zinc-300">
              {inServiceCount}/{totalActive} Busy ({utilizationPct}%)
            </span>
          </div>

          {/* Center: Compact Staff Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar py-0.5 max-w-full lg:max-w-2xl">
            {activeStaff.map((staff) => {
              const appt = data.inService.find((a) => a.staffName === staff.name)
              const isInService = staff.status === "in_service" && appt
              const isOvertime = appt?.statusNarrative?.includes("over") || (appt?.elapsedMinutes ?? 0) > (appt?.totalMinutes ?? 45)
              const isReady = staff.status === "ready"
              const isOnBreak = staff.status === "break"

              const initials = staff.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)

              return (
                <button
                  key={staff.name}
                  onClick={() => {
                    setSelectedStaff(selectedStaff === staff.name ? null : staff.name)
                    setIsExpanded(true)
                  }}
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] whitespace-nowrap transition-colors",
                    isInService && !isOvertime && "bg-[#16171d] border-[#272832] text-zinc-200 hover:border-zinc-500",
                    isInService && isOvertime && "bg-rose-500/10 border-rose-500/30 text-rose-300",
                    isReady && "bg-[#121318] border-[#1e2026] text-zinc-400 hover:text-zinc-200",
                    isOnBreak && "bg-amber-500/10 border-amber-500/20 text-amber-300",
                    selectedStaff === staff.name && "border-indigo-500 bg-[#1a1b26]"
                  )}
                  title={`${staff.name} — ${isInService ? appt?.customerName : staff.status}`}
                >
                  <div className="w-4 h-4 rounded-full bg-[#272832] flex items-center justify-center text-[9px] font-medium text-zinc-300">
                    {initials}
                  </div>
                  <span className="font-medium truncate max-w-[70px]">{staff.name.split(" ")[0]}</span>
                  {isInService && (
                    <span className={cn(
                      "text-[10px] font-mono",
                      isOvertime ? "text-rose-400 font-semibold" : "text-zinc-400"
                    )}>
                      {appt?.elapsedMinutes ?? 0}m
                    </span>
                  )}
                  {isOnBreak && <Coffee className="w-2.5 h-2.5 text-amber-400" />}
                </button>
              )
            })}
          </div>

          {/* Right: Lobby wait + expand */}
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {data.waiting.length > 0 && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-mono">
                <Clock className="w-3 h-3" />
                <span>{data.waiting.length} waiting</span>
              </div>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors px-2 py-1 rounded bg-[#16171d] border border-[#272832]"
              aria-label={isExpanded ? "Collapse station drawer" : "Expand station drawer"}
            >
              <span>{isExpanded ? "Hide Details" : "Details"}</span>
              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Collapsible Details Drawer */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#1e2026] mt-3 pt-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 py-1">
                {activeStaff.map((staff) => {
                  const appt = data.inService.find((a) => a.staffName === staff.name)
                  const elapsed = appt?.elapsedMinutes ?? 0
                  const total = appt?.totalMinutes ?? 45
                  const progressPct = Math.min(Math.round((elapsed / Math.max(total, 1)) * 100), 100)
                  const isOvertime = appt?.statusNarrative?.includes("over") || elapsed > total

                  return (
                    <div
                      key={staff.name}
                      className={cn(
                        "p-3 rounded bg-[#14151b] border border-[#20212a] text-[12px] flex flex-col justify-between gap-2",
                        selectedStaff === staff.name && "border-indigo-500/40 bg-[#181924]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-zinc-200">{staff.name}</span>
                        <span className={cn(
                          "text-[10px] font-mono",
                          staff.status === "in_service" ? (isOvertime ? "text-rose-400 font-semibold" : "text-indigo-300") : "text-zinc-400"
                        )}>
                          {staff.status === "in_service" ? (isOvertime ? "Overtime" : "In Service") : staff.status === "ready" ? "Available" : "On Break"}
                        </span>
                      </div>

                      {appt ? (
                        <div>
                          <div className="text-[12px] font-medium text-white truncate">{appt.customerName}</div>
                          <div className="text-[11px] text-zinc-400 truncate">{appt.serviceName}</div>
                          <div className="mt-2 h-1 w-full bg-[#20212a] rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all",
                                isOvertime ? "bg-rose-500" : "bg-indigo-500"
                              )}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[10px] font-mono text-zinc-400">
                            <span>{elapsed}m elapsed</span>
                            <span>{appt.statusNarrative || `${Math.max(total - elapsed, 0)}m left`}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="py-2 text-[11px] text-zinc-400">
                          {staff.status === "ready" ? "Available for next appointment" : `Break (back ${staff.backAt || "soon"})`}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </div>
  )
}
