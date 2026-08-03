"use client"

// AdoreU — Appointment Card (Schedule Excellence v1)
// Hierarchy: Customer → Service → Time → Status
// Includes Rapid Action Layer and Schedule Intelligence.

import { useState, useRef, memo } from "react"
import { format } from "date-fns"
import {
  CheckCircle2, Play, Check, Move, UserPlus, CreditCard, Repeat, Star, Crown, AlertTriangle, Clock, Sparkles, MoreVertical, Zap
} from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  checkInAppointmentAction,
  startServiceAction,
  completeAppointmentAction,
} from "../actions/appointment.actions"
import type { AppointmentDetail } from "../types/appointment.types"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CustomerHoverCardContent } from "@/domains/guest/components/customer-hover-card"
import { LiveTimer } from "./live-timer"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// Unified Status Color System (AdoreU UX Overhaul Phase 1.1)
// Flow: Booked(unconfirmed) → Confirmed(solid) → Checked In(left-bar) → In Service(pulse) → Completed(muted)

const STAFF_COLORS = [
  { base: "bg-sky-500 text-white", light: "bg-sky-100 text-sky-900 border-sky-300", accent: "bg-sky-500" },
  { base: "bg-violet-500 text-white", light: "bg-violet-100 text-violet-900 border-violet-300", accent: "bg-violet-500" },
  { base: "bg-pink-500 text-white", light: "bg-pink-100 text-pink-900 border-pink-300", accent: "bg-pink-500" },
  { base: "bg-emerald-500 text-white", light: "bg-emerald-100 text-emerald-900 border-emerald-300", accent: "bg-emerald-500" },
  { base: "bg-amber-500 text-white", light: "bg-amber-100 text-amber-900 border-amber-300", accent: "bg-amber-500" },
  { base: "bg-rose-500 text-white", light: "bg-rose-100 text-rose-900 border-rose-300", accent: "bg-rose-500" },
  { base: "bg-indigo-500 text-white", light: "bg-indigo-100 text-indigo-900 border-indigo-300", accent: "bg-indigo-500" },
  { base: "bg-teal-500 text-white", light: "bg-teal-100 text-teal-900 border-teal-300", accent: "bg-teal-500" },
]

function getStaffColor(staffId?: string) {
  if (!staffId) return STAFF_COLORS[0]
  let hash = 0
  for (let i = 0; i < staffId.length; i++) {
    hash = staffId.charCodeAt(i) + ((hash << 5) - hash)
  }
  return STAFF_COLORS[Math.abs(hash) % STAFF_COLORS.length]
}

export const STATUS_LABEL: Record<string, string> = {
  booked: "Unconfirmed",
  pending_deposit: "Awaiting Deposit",
  confirmed: "Confirmed",
  checked_in: "Checked In",
  in_service: "In Service",
  service_complete: "Service Done",
  completed: "Paid",
  checkout_pending: "Service Done",
  cancelled: "Cancelled",
  no_show: "No Show",
}

export const PRIMARY_ACTION: Record<string, { label: string; color: string; bg: string }> = {
  booked: { label: "Check In", color: "text-amber-600", bg: "bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20" },
  pending_deposit: { label: "Deposit Paid", color: "text-amber-600", bg: "bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20" },
  confirmed: { label: "Check In", color: "text-amber-600", bg: "bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20" },
  checked_in: { label: "Start", color: "text-emerald-600", bg: "bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20" },
  in_service: { label: "Done", color: "text-teal-600", bg: "bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20" },
  service_complete: { label: "Checkout", color: "text-violet-600", bg: "bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20" },
  checkout_pending: { label: "Checkout", color: "text-violet-600", bg: "bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20" },
}

interface Props {
  appointment: AppointmentDetail
  onUpdate: () => void
  onCheckout?: (appointment: AppointmentDetail) => void
  onSelect?: (appointment: AppointmentDetail) => void
  onCustomerClick?: (id: string) => void
  onResizeStart?: (e: React.PointerEvent, appointment: AppointmentDetail) => void
  cardHeight?: number
  hasConflict?: boolean
  hasLiveFloor?: boolean
  subServices?: any[]
  customStartTime?: Date
  customEndTime?: Date
}

export function AppointmentCardBase({ appointment, onUpdate, onCheckout, onSelect, onCustomerClick, onResizeStart, cardHeight = 60, hasConflict = false, hasLiveFloor = false, subServices, customStartTime, customEndTime }: Props) {
  const [acting, setActing] = useState(false)
  
  const staffColor = getStaffColor(appointment.primaryStaff?.id)
  
  // Apply Status Color Rules (AdoreU UX Overhaul Phase 1.1)
  let cardStyles = staffColor.base
  let cardBorders = ""
  let isNoShow = false
  
  switch (appointment.status) {
    case "booked":
    case "pending_deposit":
      cardStyles = staffColor.light
      cardBorders = `border border-dashed ${staffColor.light.split(" ").find(c => c.startsWith("border-"))}`
      break
    case "confirmed":
      cardStyles = staffColor.base
      break
    case "checked_in":
    case "service_complete":
    case "checkout_pending":
      cardStyles = staffColor.base
      cardBorders = "border-l-[3px] border-l-white"
      break
    case "in_service":
      cardStyles = staffColor.base
      cardBorders = "animate-pulse"
      break
    case "completed":
      cardStyles = `${staffColor.base} opacity-70`
      cardBorders = `border-l-4 border-l-violet-500`
      break
    case "no_show":
      cardStyles = "bg-slate-50 text-slate-500 border-l-4 border-l-slate-400 opacity-80"
      isNoShow = true
      break
    case "cancelled":
      cardStyles = "bg-rose-50 text-rose-500 border-l-4 border-l-rose-400 opacity-80 line-through"
      break
  }
  
  // Swipe mechanics
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const [swipeFlash, setSwipeFlash] = useState<string | null>(null)
  const swipeStartX = useRef<number | null>(null)
  
  function handlePointerDown(e: React.PointerEvent) {
    if (appointment.type === "blocked" || appointment.status === "completed" || appointment.status === "cancelled" || appointment.status === "no_show") return
    swipeStartX.current = e.clientX
    setIsSwiping(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isSwiping || swipeStartX.current === null) return
    const delta = e.clientX - swipeStartX.current
    if (delta > 0 && delta < 100) {
      setSwipeOffset(delta)
    }
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!isSwiping) return
    setIsSwiping(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
    
    if (swipeOffset > 80) {
      // Trigger action
      setSwipeOffset(0)
      handlePrimaryAction(e as unknown as React.MouseEvent)
      
      // Flash colors based on what the NEXT state is
      const flashColor = 
        appointment.status === "booked" || appointment.status === "confirmed" ? "bg-amber-400" :
        appointment.status === "checked_in" ? "bg-emerald-400" :
        appointment.status === "in_service" ? "bg-teal-400" :
        "bg-violet-400"
      
      setSwipeFlash(flashColor)
      setTimeout(() => setSwipeFlash(null), 400)
    } else {
      setSwipeOffset(0)
    }
    swipeStartX.current = null
  }

  const primary = PRIMARY_ACTION[appointment.status]

  const isShort = cardHeight < 48
  const isTall = cardHeight > 80

  const startTimeObj = customStartTime || new Date(appointment.startsAt)
  const startTime = format(startTimeObj, "h:mm")
  const endTimeObj = customEndTime || (appointment.endsAt ? new Date(appointment.endsAt) : null)
  const endTime = endTimeObj ? format(endTimeObj, "h:mm a") : ""
  const timeRange = endTime ? `${startTime} – ${endTime}` : format(startTimeObj, "h:mm a")
  
  const targetServices = subServices || appointment.appointmentServices || []
  const services = targetServices.map((s: any) => s.service?.name).join(", ") || ""

  // Intelligence
  const isVip = appointment.customer?.isVip
  const isFirstVisit = appointment.customer ? appointment.customer.totalVisits === 0 : false
  const hasMembership = appointment.customer?.activeMemberships && appointment.customer.activeMemberships.length > 0
  const isCriticalHealth = appointment.customer?.relationshipHealth === "critical"
  const isLate = (appointment.status === "booked" || appointment.status === "confirmed") && new Date(appointment.startsAt) < new Date()

  async function handleAction(action: () => Promise<any>, e: React.MouseEvent) {
    e.stopPropagation()
    if (acting) return
    setActing(true)
    try {
      const res = await action()
      if (res && !res.success) {
        toast.error(res.error || "Action failed")
      } else {
        onUpdate()
      }
    } catch (err: any) {
      toast.error(err.message || "An unexpected error occurred")
    } finally {
      setActing(false)
    }
  }

  function handlePrimaryAction(e: React.MouseEvent) {
    e.stopPropagation()
    if (acting) return
    switch (appointment.status) {
      case "pending_deposit":
        if (onCheckout) onCheckout(appointment)
        return
      case "booked":
      case "confirmed":
        return handleAction(() => checkInAppointmentAction(appointment.id), e)
      case "checked_in":
        return handleAction(() => startServiceAction(appointment.id), e)
      case "in_service":
        return handleAction(() => completeAppointmentAction(appointment.id), e)
      case "service_complete":
      case "checkout_pending":
        if (onCheckout) onCheckout(appointment)
        return
      case "completed":
        // Read-only — no action, just open detail view
        if (onSelect) onSelect(appointment)
        return
    }
  }

  function handleClick() {
    if (onSelect) onSelect(appointment)
  }

  return (
    <TooltipProvider delay={400}>
      <Tooltip>
        <TooltipTrigger 
          render={<div />}
          role="button"
          tabIndex={0}
          onClick={handleClick}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick() }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          data-id={appointment.id}
          style={{ transform: `translateX(${swipeOffset}px)` }}
          className={`
            w-full h-full rounded-[6px]
            ${swipeFlash ? swipeFlash : appointment.type !== "blocked" ? `${cardStyles} ${cardBorders}` : "bg-adu-surface border border-adu-border"}
            transition-all ${isSwiping ? "duration-0" : "duration-300"} cursor-pointer text-left overflow-hidden
            relative group outline-none
          `}
        >

      {appointment.type === "blocked" ? (
        <div className="w-full h-full px-3 py-2 flex flex-col justify-start items-start relative z-10" style={{ backgroundColor: "color-mix(in srgb, var(--foreground) 3%, transparent)" }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--foreground) 8%, transparent), color-mix(in srgb, var(--foreground) 8%, transparent) 2px, transparent 2px, transparent 10px)" }} />
          <div className="relative z-10 flex flex-col items-start text-left w-full gap-0.5">
            <span className="text-caption font-medium text-adu-text mb-0.5 leading-tight">Block</span>
            {!isShort && (
              <>
                <span className="text-micro text-adu-text-muted leading-tight truncate w-full">{appointment.notes?.replace("BLOCKED: ", "") || "Break"}</span>
                <span className="text-micro text-adu-text-muted mt-0.5 leading-tight">{timeRange.toLowerCase().replace("am", "am").replace("pm", "pm")}</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="px-3 py-2 h-full flex flex-col justify-start min-w-0 overflow-hidden relative z-10">
          {isShort ? (
            <div className="flex items-center gap-2 h-full min-w-0 w-full text-[11px] leading-tight">
              <span className="font-medium opacity-80 shrink-0">{startTime}</span>
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <span 
                  className={`font-semibold truncate ${appointment.customer ? "hover:underline cursor-pointer" : ""} ${isNoShow ? "line-through opacity-70" : ""}`}
                  onClick={(e) => {
                    if (appointment.customer && onCustomerClick) {
                      e.stopPropagation();
                      onCustomerClick(appointment.customer.id);
                    }
                  }}
                >
                  {appointment.customer?.fullName || "Walk-In"}
                </span>
              </div>
              <div className="flex items-center gap-1 opacity-80 shrink-0">
                {isVip && <Star className="w-2.5 h-2.5 fill-current" />}
                {isCriticalHealth && <AlertTriangle className="w-2.5 h-2.5" />}
                {isLate && <Clock className="w-2.5 h-2.5" />}
              </div>
            </div>
          ) : (
            <>
              {/* Time Range */}
              <span className="text-[11px] font-medium opacity-80 mb-0.5 min-w-0 w-full block truncate">
                {timeRange}
              </span>
              
              {/* Customer Name */}
              <div className="flex items-center gap-1.5 mb-0.5 min-w-0 w-full">
                <span 
                  className={`text-sm font-semibold truncate leading-tight ${appointment.customer ? "hover:underline cursor-pointer" : ""} ${isNoShow ? "line-through opacity-70" : ""}`}
                  onClick={(e) => {
                    if (appointment.customer && onCustomerClick) {
                      e.stopPropagation();
                      onCustomerClick(appointment.customer.id);
                    }
                  }}
                >
                  {appointment.customer?.fullName || "Walk-In"}
                </span>
                
                <div className="flex items-center gap-1 shrink-0 opacity-80">
                  {appointment.status === "pending_deposit" && <span title="Awaiting Deposit"><AlertTriangle className="w-2.5 h-2.5 text-amber-600" /></span>}
                  {isVip && <Star className="w-2.5 h-2.5 fill-current" />}
                  {isCriticalHealth && <AlertTriangle className="w-2.5 h-2.5" />}
                  {isLate && <Clock className="w-2.5 h-2.5" />}
                </div>
              </div>

              {/* Service Name */}
              {services && (
                <p className="text-xs truncate leading-tight opacity-90 min-w-0 w-full">
                  {services}
                </p>
              )}
              
              {/* Resource indicator */}
              {appointment.resource && (
                <p className="text-[10px] opacity-70 mt-0.5 truncate min-w-0 w-full">
                  Resource: {appointment.resource.name}
                </p>
              )}
            </>
          )}

          {/* Smart Action Button */}
          {hasLiveFloor && primary && appointment.status !== "completed" && (appointment.type as string) !== "blocked" && (
            <button
              onClick={handlePrimaryAction}
              disabled={acting}
              className={cn(
                "mt-auto text-[11px] font-semibold px-2 py-0.5 rounded-full transition-colors truncate self-start border",
                appointment.status === 'booked' || appointment.status === 'pending_deposit'
                  ? "bg-black/5 hover:bg-black/10 text-current border-black/10"
                  : "bg-white/20 hover:bg-white/30 text-white border-white/20",
                acting && "opacity-50"
              )}
            >
              {acting ? "..." : primary.label}
            </button>
          )}

          {/* Live Timer */}
          {hasLiveFloor && appointment.status === "in_service" && appointment.serviceStartedAt && (
            <div className="absolute top-2 right-2">
              <LiveTimer startedAt={appointment.serviceStartedAt} />
            </div>
          )}

          {acting && (
            <div className="absolute inset-0 bg-adu-background/40 flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-adu-border border-t-white rounded-full animate-spin" />
            </div>
          )}

          {/* Resize handle */}
          <div className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100" data-resize-handle onPointerDown={(e) => { e.stopPropagation(); if (onResizeStart) onResizeStart(e, appointment); }} />
        </div>
      )}
        </TooltipTrigger>
        {appointment.type !== "blocked" && appointment.customer && (
          <TooltipContent side="right" align="start" className="p-0 border-0 bg-transparent  z-50">
            <CustomerHoverCardContent customerId={appointment.customer.id} appointment={appointment} />
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  )
}

// Memoize: only re-render when appointment identity, status, time, staff, or height changes
export const AppointmentCard = memo(AppointmentCardBase, (prev, next) => {
  return (
    prev.appointment.id === next.appointment.id &&
    prev.appointment.status === next.appointment.status &&
    prev.appointment.estimatedDurationMinutes === next.appointment.estimatedDurationMinutes &&
    prev.appointment.startsAt === next.appointment.startsAt &&
    prev.appointment.endsAt === next.appointment.endsAt &&
    prev.appointment.primaryStaff?.id === next.appointment.primaryStaff?.id &&
    prev.cardHeight === next.cardHeight &&
    prev.hasConflict === next.hasConflict &&
    prev.hasLiveFloor === next.hasLiveFloor
  )
})
