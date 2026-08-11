"use client"

import { useState, useEffect } from "react"
import { format, startOfDay, endOfDay } from "date-fns"
import { CheckCircle2, Circle, Zap, RefreshCw, AlertCircle, Loader2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { getTeamMemberAction, getStaffIntelligenceAction } from "@/domains/team/actions/team.actions"
import { listAppointmentsAction, checkInAppointmentAction, startServiceAction, completeAppointmentAction } from "@/domains/scheduling/actions/appointment.actions"
import type { StaffIntelligence } from "@/domains/team/services/staff-intelligence.service"
import { StaffEarningsDashboard } from "./staff-earnings-dashboard"

interface StaffTodayProps {
  staffId: string
}

export function StaffTodayView({ staffId }: StaffTodayProps) {
  const [loading, setLoading] = useState(true)
  const [staff, setStaff] = useState<any>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [intelligence, setIntelligence] = useState<StaffIntelligence | null>(null)
  const [currentTime] = useState(new Date())
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [staffRes, appointmentsRes, intelRes] = await Promise.all([
          getTeamMemberAction(staffId),
          listAppointmentsAction({ 
            staffId, 
            date: currentTime,
          }),
          getStaffIntelligenceAction(staffId)
        ])

        if (staffRes.success) setStaff(staffRes.data)
        if (appointmentsRes.success) setAppointments(appointmentsRes.data)
        if (intelRes.success) setIntelligence(intelRes.data)
      } catch (error) {
        console.error("Failed to load staff today data", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [staffId, currentTime])

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto px-6 md:px-10 py-12 flex items-center justify-center min-h-[500px]">
        <RefreshCw className="w-6 h-6 text-adu-text/20 animate-spin" />
      </div>
    )
  }

  if (!staff) {
    return (
      <div className="w-full max-w-4xl mx-auto px-6 md:px-10 py-12 flex flex-col items-center justify-center min-h-[500px]">
        <AlertCircle className="w-5 h-5 text-adu-text-muted mb-4" />
        <p className="text-adu-text-secondary">Staff member not found.</p>
      </div>
    )
  }

  // Sort appointments by time
  const sortedAppointments = [...appointments].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  
  // Find the "Next Up" appointment (first one that hasn't ended or is currently active)
  const nextUp = sortedAppointments.find(a => 
    ["booked", "confirmed", "checked_in", "in_service", "processing"].includes(a.status)
  )

  const rebookingRate = intelligence?.metrics.rebookingInfluence || 0;

  async function handleNextUpAction() {
    if (!nextUp) return
    setIsTransitioning(true)
    try {
      if (nextUp.status === "booked" || nextUp.status === "confirmed") {
        await checkInAppointmentAction(nextUp.id)
      } else if (nextUp.status === "checked_in") {
        await startServiceAction(nextUp.id)
      } else if (nextUp.status === "in_service" || nextUp.status === "processing") {
        await completeAppointmentAction(nextUp.id)
      }
      
      // Refresh local list
      const appointmentsRes = await listAppointmentsAction({ 
        staffId, 
        date: currentTime,
      })
      if (appointmentsRes.success) setAppointments(appointmentsRes.data)
    } catch (e) {
      console.error("Failed to update status", e)
    } finally {
      setIsTransitioning(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6 md:px-10 py-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-lg tracking-tight font-medium text-adu-text tracking-tight flex items-center gap-2">
            My Day
            <span className="text-caption font-medium text-adu-text-muted uppercase tracking-tight ml-4 px-3 py-1 rounded-[12px] bg-adu-surface border border-adu-border">
              {format(currentTime, "EEEE, MMMM d")}
            </span>
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Next Up & Schedule */}
        <div className="md:col-span-8 space-y-8">
          
          {/* NEXT UP ENGINE */}
          {nextUp ? (
            <div className={cn(
              "bg-adu-surface border rounded-[12px] overflow-hidden relative shadow-[0_0_40px_var(--surface)] transition-colors duration-500",
              nextUp.status === "in_service" || nextUp.status === "processing" 
                ? "border-adu-warning/30" 
                : "border-adu-accent/20"
            )}>
              <div className={cn(
                "absolute top-0 left-0 w-full h-1",
                nextUp.status === "in_service" || nextUp.status === "processing" ? "bg-adu-warning" : "bg-adu-accent"
              )} />
              
              <div className="p-8">
                <div className="flex items-center gap-2 mb-6">
                  <span className={cn(
                    "w-2 h-2 rounded-full animate-pulse",
                    nextUp.status === "in_service" || nextUp.status === "processing" ? "bg-adu-warning" : "bg-adu-accent"
                  )} />
                  <h2 className="text-micro font-medium text-adu-text-muted uppercase tracking-tight">
                    {nextUp.status === "in_service" || nextUp.status === "processing" ? "In Service" : "Next Up"} • {format(new Date(nextUp.startsAt), "h:mm a")}
                  </h2>
                </div>

                <div className="flex items-start gap-5 mb-8">
                  <Avatar className="w-5 h-5 rounded-[12px] border border-adu-border">
                    <AvatarImage src={nextUp.customer?.avatarUrl} />
                    <AvatarFallback className={cn(
                      "text-base font-medium",
                      nextUp.status === "in_service" || nextUp.status === "processing" ? "bg-adu-warning/30 text-adu-warning/70" : "bg-adu-surface-active text-adu-accent/70"
                    )}>
                      {nextUp.customer?.fullName ? nextUp.customer.fullName.substring(0, 2).toUpperCase() : "WI"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg tracking-tight font-medium text-adu-text tracking-tight mb-1">{nextUp.customer?.fullName || "Quick sale"}</h3>
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {nextUp.customer?.isVip && (
                        <span className="inline-flex items-center gap-1 text-micro font-medium text-adu-warning/70 uppercase tracking-tight px-2 py-0.5 rounded-[12px] bg-adu-warning/10/10 border border-adu-warning/20">
                          <Zap className="w-3 h-3" fill="currentColor" /> VIP
                        </span>
                      )}
                      {nextUp.customer && (
                        <span className="text-caption2 text-adu-text-secondary font-medium">
                          {nextUp.customer.totalVisits || 0} visits
                        </span>
                      )}
                    </div>
                    <p className="text-subheading font-medium text-adu-text">
                      {nextUp.appointmentServices?.map((as: any) => as.service.name).join(", ") || "Service"}
                    </p>
                  </div>
                </div>

                {/* Context Blocks */}
                {nextUp.customer && (
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-adu-surface border border-adu-border rounded-[16px] p-5">
                      <p className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-2">History</p>
                      <p className="text-caption text-adu-text">Last visit: {nextUp.customer.lastVisitDate ? format(new Date(nextUp.customer.lastVisitDate), "MMMM d") : 'First visit'}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="bg-adu-surface border-t border-adu-border px-8 py-4 flex justify-between items-center">
                <span className="text-caption text-adu-text-secondary font-medium">
                  Service time: {format(new Date(nextUp.startsAt), "h:mm a")} - {format(new Date(new Date(nextUp.startsAt).getTime() + (nextUp.estimatedDurationMinutes * 60000)), "h:mm a")}
                </span>
                <Button 
                  onClick={handleNextUpAction}
                  disabled={isTransitioning}
                  className={cn(
                    "hover:opacity-90 text-caption font-medium min-w-[140px] transition-colors",
                    nextUp.status === "in_service" || nextUp.status === "processing" ? "bg-adu-warning hover:bg-adu-warning text-white" : ""
                  )}
                >
                  {isTransitioning && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isTransitioning ? "Updating..." : 
                    nextUp.status === "booked" || nextUp.status === "confirmed" ? "Check In Client" :
                    nextUp.status === "checked_in" ? "Start Service" :
                    "Complete Service"
                  }
                </Button> 
              </div> 
            </div> 
          ) : ( 
            <div className="bg-adu-surface border border-adu-border rounded-[12px] p-8 text-center"> 
              <p className="text-adu-text/50 font-medium">No upcoming appointments today.</p> 
            </div> 
          )} 

          {/* SCHEDULE */} 
          <div> 
            <h2 className="text-micro font-medium text-adu-text/30 uppercase tracking-tight mb-6 px-1">Today's Schedule</h2> 
            {sortedAppointments.length > 0 ? ( 
              <div className="space-y-1 relative"> 
                <div className="absolute left-[27px] top-4 bottom-4 w-px bg-adu-surface-hover" />
                
                {sortedAppointments.map((appt) => {
                  let status: "completed" | "next" | "confirmed" = "confirmed"
                  if (["service_complete", "checkout_pending", "checked_out", "closed"].includes(appt.status)) {
                    status = "completed"
                  }
                  if (nextUp && nextUp.id === appt.id) {
                    status = "next"
                  }

                  return (
                    <ScheduleItem 
                      key={appt.id}
                      time={format(new Date(appt.startsAt), "h:mm a")} 
                      guest={appt.customer?.fullName || "Quick sale"} 
                      service={appt.appointmentServices?.map((as: any) => as.service.name).join(", ") || "Service"} 
                      status={status} 
                      isActive={status === "next" && (appt.status === "in_service" || appt.status === "processing")}
                    />
                  )
                })}
              </div>
            ) : (
              <p className="text-adu-text-muted text-caption px-1">Your schedule is clear today.</p>
            )}
          </div>
        </div>

        {/* Right Column: Goal & Metrics */}
        <div className="md:col-span-4 space-y-6">
          
          {/* TODAY'S GOAL */}
          <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6">
            <h2 className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-5">Today's Goal</h2>
            
            <p className="text-subheading font-medium text-adu-text leading-snug mb-2">
              Deliver excellent service.
            </p>
          </div>

          <StaffEarningsDashboard staffId={staffId} />

          <div className="bg-adu-surface border border-adu-border rounded-[12px] p-6">
            <h2 className="text-micro font-medium text-adu-text-muted uppercase tracking-tight mb-5">My Performance (30 Days)</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-caption mb-1">
                  <span className="text-adu-text-secondary font-medium">Rebooking Rate</span>
                  <span className={rebookingRate > 70 ? "text-adu-success/70 font-medium" : "text-adu-warning/70 font-medium"}>
                    {rebookingRate}%
                  </span>
                </div>
              </div>
              <div className="h-px w-full bg-adu-surface-hover" />
              <div>
                <div className="flex justify-between text-caption mb-1">
                  <span className="text-adu-text-secondary font-medium">Appointments Completed</span>
                  <span className="text-adu-text font-medium">{intelligence?.metrics.appointmentsCompleted || 0}</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" className="w-full mt-6 border border-adu-border text-caption2 font-medium text-adu-text/70 hover:bg-adu-surface-hover transition-colors"> View Full Dashboard </Button> 
          </div> 
        </div> 
      </div> 
    </div> 
  ) 
} 

function ScheduleItem({ time, guest, service, status, isActive }: { time: string, guest: string, service: string, status: "completed" | "next" | "confirmed", isActive?: boolean }) { 
  return ( 
    <div className={cn( 
      "flex items-center gap-4 py-3 px-3 rounded-[16px] transition-colors group relative z-10", 
      status === "next" ? "bg-adu-surface border border-adu-border" : "hover:bg-adu-surface-hover" 
    )}> 
      <div className={cn( 
        "w-8 text-caption font-medium text-right shrink-0", 
        status === "completed" ? "text-adu-text/30" : status === "next" ? (isActive ? "text-adu-warning font-medium" : "text-adu-accent/70 font-medium") : "text-adu-text/70" 
      )}> 
        {time} 
      </div> 
      <div className="relative shrink-0 flex items-center justify-center z-10 bg-adu-surface"> 
        {status ==="completed" ? (
          <CheckCircle2 className="w-4 h-4 text-adu-success bg-adu-surface" />
        ) : status === "next" ? (
          <div className={cn("w-4 h-4 rounded-full border-[4px] bg-adu-surface", isActive ? "border-adu-warning animate-pulse" : "border-adu-accent")} />
        ) : (
          <Circle className="w-4 h-4 text-adu-text/20 fill-adu-surface" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn(
          "text-body font-medium truncate",
          status === "completed" ? "text-adu-text-muted line-through decoration-white/20" : "text-adu-text"
        )}>
          {guest}
        </p>
        <p className={cn(
          "text-caption2 truncate",
          status === "completed" ? "text-adu-text/30" : "text-adu-text-secondary"
        )}>
          {service}
        </p>
      </div>
    </div>
  )
}
