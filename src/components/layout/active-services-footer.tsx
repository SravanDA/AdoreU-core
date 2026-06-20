"use client"

import { useEffect, useState } from "react"
import { listAppointmentsAction } from "@/domains/appointments/actions/appointment.actions"
import type { AppointmentDetail } from "@/domains/appointments/types/appointment.types"

export function ActiveServicesFooter() {
  const [activeAppointments, setActiveAppointments] = useState<AppointmentDetail[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchActive() {
      // Fetch appointments for today
      const today = new Date()
      const res = await listAppointmentsAction({ date: today })
      if (res.success) {
        // Filter for checked_in or in_service
        const active = (res.data as unknown as AppointmentDetail[]).filter(
          (a) => a.status === "in_service" || a.status === "checked_in"
        )
        setActiveAppointments(active)
      }
      setLoading(false)
    }

    fetchActive()
    // Poll every 30 seconds
    const interval = setInterval(fetchActive, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading && activeAppointments.length === 0) {
    return (
      <div className="bg-adu-background flex items-stretch h-[60px] overflow-hidden shrink-0 border-t border-white/[0.08]">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-3 px-5 border-r border-white/[0.04] min-w-[230px] shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 adu-shimmer opacity-30" />
            <div className="w-9 h-9 rounded-none bg-white/[0.04]" />
            <div className="flex-1">
              <div className="h-3 w-24 bg-white/[0.06] rounded-none mb-2" />
              <div className="h-2 w-16 bg-white/[0.04] rounded-none" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (activeAppointments.length === 0) {
    return (
      <div className="h-[60px] bg-adu-background flex items-center px-6 border-t border-white/[0.08]">
        <p className="text-[11px] uppercase tracking-widest text-adu-text-muted">No services require attention</p>
      </div>
    )
  }

  return (
    <div className="bg-adu-background flex items-stretch h-[60px] overflow-x-auto shrink-0 custom-scrollbar border-t border-white/[0.08]">
      {activeAppointments.map((appt, index) => {
        const isCheckedIn = appt.status === "checked_in"
        const mainService = appt.appointmentServices[0]?.service?.name || "Service"
        const itemsCount = appt.appointmentServices.length
        
        const isFirst = index === 0
        const squareClass = isFirst 
          ? "bg-adu-periwinkle text-adu-text-inverse shadow-sm" 
          : "bg-white/[0.06] text-white"

        return (
          <div
            key={appt.id}
            className="flex items-center gap-3 px-5 border-r border-white/[0.04] min-w-[230px] shrink-0 hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className={`w-9 h-9 rounded-none flex items-center justify-center font-semibold text-[12px] ${squareClass}`}>
              S{index + 1}
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-0.5">
                <p className="text-[13px] font-medium text-white truncate pr-2 tracking-tight">
                  {appt.customer?.fullName || "Walk-in"}
                </p>
                {!isCheckedIn ? (
                  <span className="text-[10px] font-medium bg-adu-positive text-adu-text-inverse px-2 py-0.5 rounded-full shadow-sm">
                    In process
                  </span>
                ) : (
                  <span className="text-[10px] font-medium bg-white/[0.1] text-white px-2 py-0.5 rounded-full">
                    Checked in
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-adu-text-muted truncate mt-0.5">
                <span>{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</span>
                <span className="text-white/20 text-[10px]">→</span>
                <span className="text-adu-text-secondary">{mainService}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
