"use client"

import { useState, useEffect } from "react"
import { selfCheckInAction, getTodayAppointmentsForCheckinAction } from "@/domains/scheduling/actions/checkin.actions"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { CheckCircle2, User, Clock, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface AppointmentData {
  id: string
  firstName: string
  startsAt: Date
  serviceName: string
}

export function CheckinClient({ initialAppointments, workspaceSlug }: { initialAppointments: AppointmentData[], workspaceSlug: string }) {
  const [appointments, setAppointments] = useState<AppointmentData[]>(initialAppointments)
  const [checkingIn, setCheckingIn] = useState<string | null>(null)
  const [checkedInIds, setCheckedInIds] = useState<Set<string>>(new Set())

  // Refresh list every 30 seconds to catch new arrivals
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await getTodayAppointmentsForCheckinAction(workspaceSlug)
      if (res.success && res.data) {
        // Only update if not currently interacting
        if (!checkingIn) {
          setAppointments(res.data.appointments)
        }
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [workspaceSlug, checkingIn])

  async function handleCheckIn(id: string) {
    if (checkingIn || checkedInIds.has(id)) return
    
    setCheckingIn(id)
    
    try {
      const res = await selfCheckInAction(id)
      
      if (res.success) {
        setCheckedInIds(prev => new Set(prev).add(id))
        toast.success("Checked in successfully! Please take a seat.")
      } else {
        toast.error("Failed to check in. Please see the front desk.")
      }
    } catch (e) {
      toast.error("An error occurred. Please see the front desk.")
    } finally {
      setCheckingIn(null)
    }
  }

  if (appointments.length === 0) {
    return (
      <div className="bg-adu-surface border border-adu-border p-8 text-center animate-in fade-in zoom-in duration-500 rounded-lg">
        <Clock className="w-12 h-12 text-adu-text-muted mx-auto mb-4 opacity-50" strokeWidth={1} />
        <p className="text-body font-light text-adu-text-secondary">No upcoming appointments right now.</p>
        <p className="text-caption text-adu-text-muted mt-2">Walk-ins? Please see the front desk.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {appointments.map((apt) => {
        const isCheckedIn = checkedInIds.has(apt.id)
        const isChecking = checkingIn === apt.id

        return (
          <button
            key={apt.id}
            onClick={() => handleCheckIn(apt.id)}
            disabled={isCheckedIn || isChecking}
            className={`
              w-full text-left flex items-center justify-between p-6 rounded-lg transition-all duration-300
              ${isCheckedIn 
                ? "bg-emerald-500/10 border border-emerald-500/20" 
                : "bg-adu-surface border border-adu-border hover:border-adu-text/30 active:scale-[0.98]"
              }
            `}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className={`text-subtitle1 font-medium ${isCheckedIn ? "text-emerald-500" : "text-adu-text"}`}>
                  {apt.firstName}
                </p>
                <span className="text-caption text-adu-text-muted mt-1">
                  • {format(new Date(apt.startsAt), "h:mm a")}
                </span>
              </div>
              <p className={`text-body font-light ${isCheckedIn ? "text-emerald-500/70" : "text-adu-text-secondary"}`}>
                {apt.serviceName}
              </p>
            </div>
            
            <div className="flex items-center justify-center w-12 h-12 shrink-0">
              {isCheckedIn ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-in zoom-in" strokeWidth={1.5} />
              ) : isChecking ? (
                <Loader2 className="w-6 h-6 text-adu-text-secondary animate-spin" />
              ) : (
                <div className="w-8 h-8 rounded-full border border-adu-border flex items-center justify-center text-adu-text-muted group-hover:border-adu-text/30 transition-colors">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
