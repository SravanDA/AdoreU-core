"use client"

// AdoreU — Linear-Grade Today Schedule Stream
// Clean appointment list with status indicators, client info, and direct checkout.

import { useMemo } from "react"
import { GlassCard } from "../signature/glass-card"
import { cn } from "@/lib/utils"
import { Calendar, ArrowUpRight } from "lucide-react"
import Link from "next/link"

interface TimelineAppointment {
  id: string
  time: string
  service: string
  detail: string // "Customer · Staff"
  status?: "in_progress" | "upcoming" | "completed"
  price?: number
}

interface TodayTimelineProps {
  appointments: TimelineAppointment[]
  className?: string
}

export function TodayTimeline({ appointments, className }: TodayTimelineProps) {
  const nowFormatted = useMemo(() => {
    const d = new Date()
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
  }, [])

  return (
    <GlassCard className={cn("p-4 md:p-5 flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1e2026] mb-2">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-zinc-400" />
          <h3 className="text-[13px] font-medium tracking-tight text-zinc-200">
            Schedule Lineup
          </h3>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 bg-[#16171d] px-2 py-0.5 rounded border border-[#272832]">
          <span>{nowFormatted}</span>
        </div>
      </div>

      {/* Stream List */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#181920] -mx-1.5 px-1.5">
        {appointments.length === 0 ? (
          <div className="py-12 text-center text-[12px] text-zinc-400">
            No appointments scheduled for today
          </div>
        ) : (
          appointments.map((appt, idx) => {
            const isFirstActive = idx === 0
            const [customerName, staffName] = appt.detail.split("·").map((s) => s.trim())

            return (
              <div
                key={appt.id}
                className="group flex items-center justify-between py-2.5 px-2 rounded hover:bg-[#16171d] transition-colors cursor-default"
              >
                {/* Left: Status Icon + Time + Service & Client */}
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Status Indicator */}
                  <div className="shrink-0">
                    {isFirstActive ? (
                      <span className="flex h-2 w-2 rounded-full bg-emerald-400" title="In Service" />
                    ) : (
                      <span className="flex h-2 w-2 rounded-full border border-zinc-600" title="Upcoming" />
                    )}
                  </div>

                  {/* Time Badge */}
                  <span className="text-[11px] font-mono text-zinc-400 tabular-nums w-[56px] shrink-0">
                    {appt.time}
                  </span>

                  {/* Service & Client Dossier */}
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-medium text-white truncate group-hover:text-indigo-300 transition-colors">
                      {appt.service}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 truncate">
                      <span className="text-zinc-300">{customerName || "Guest"}</span>
                      {staffName && (
                        <>
                          <span className="text-zinc-600">·</span>
                          <span className="text-zinc-400">{staffName}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Quick Action / Status Tag */}
                <div className="shrink-0 flex items-center gap-2">
                  <Link
                    href={`/sales?customer=${encodeURIComponent(customerName || "")}`}
                    className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-0.5 rounded bg-[#181920] hover:bg-[#20212b] text-[11px] font-medium text-zinc-300 hover:text-white border border-[#272832] flex items-center gap-1"
                  >
                    <span>Checkout</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </Link>

                  {isFirstActive ? (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                      IN SERVICE
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#181920] text-zinc-400 border border-[#272832]">
                      UPCOMING
                    </span>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer link to calendar */}
      <div className="pt-3 border-t border-[#1e2026] mt-2 flex justify-between items-center text-[11px] font-mono">
        <span className="text-zinc-400">{appointments.length} Total Bookings</span>
        <Link href="/calendar" className="text-zinc-300 hover:text-white transition-colors flex items-center gap-1">
          <span>Calendar</span>
          <ArrowUpRight className="w-3 h-3 text-zinc-400" />
        </Link>
      </div>
    </GlassCard>
  )
}

