"use client"

// AdoreU — Appointment Card (Schedule Excellence v1)
// Hierarchy: Customer → Service → Time → Status
// Includes Rapid Action Layer and Schedule Intelligence.

import { useState, memo } from "react"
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

export const STATUS_ACCENT: Record<string, string> = {
  booked: "border-l-adu-zoom text-adu-text",
  confirmed: "border-l-adu-fluff text-adu-text",
  checked_in: "border-l-adu-meeting text-adu-text",
  in_service: "border-l-adu-poison text-adu-text",
  completed: "border-l-adu-busy text-adu-text",
  cancelled: "border-l-adu-giraffe text-adu-text",
  no_show: "border-l-white/50 text-adu-text",
}

export const STATUS_BG: Record<string, string> = {
  booked: "bg-adu-zoom/15 group-hover:bg-adu-zoom/25",
  confirmed: "bg-adu-fluff/15 group-hover:bg-adu-fluff/25",
  checked_in: "bg-adu-meeting/15 group-hover:bg-adu-meeting/25",
  in_service: "bg-adu-poison/15 group-hover:bg-adu-poison/25",
  completed: "bg-adu-busy/15 group-hover:bg-adu-busy/25",
  cancelled: "bg-adu-giraffe/15 group-hover:bg-adu-giraffe/25",
  no_show: "bg-adu-surface0 group-hover:bg-adu-surface-hover",
}

export const STATUS_DOT: Record<string, string> = {
  booked: "bg-adu-zoom",
  confirmed: "bg-adu-fluff",
  checked_in: "bg-adu-meeting",
  in_service: "bg-adu-poison",
  completed: "bg-adu-busy",
  cancelled: "bg-adu-giraffe",
  no_show: "bg-adu-surface0",
}

export const STATUS_LABEL: Record<string, string> = {
  booked: "Booked",
  confirmed: "Confirmed",
  checked_in: "Checked In",
  in_service: "In Service",
  completed: "Checkout",
  checkout_pending: "Checkout",
  cancelled: "Cancelled",
  no_show: "No Show",
}

export const PRIMARY_ACTION: Record<string, { label: string; color: string; bg: string }> = {
  booked: { label: "Check In", color: "text-adu-meeting", bg: "bg-adu-meeting/10 hover:bg-adu-meeting/20 border border-adu-meeting/20" },
  confirmed: { label: "Check In", color: "text-adu-meeting", bg: "bg-adu-meeting/10 hover:bg-adu-meeting/20 border border-adu-meeting/20" },
  checked_in: { label: "Start", color: "text-adu-poison", bg: "bg-adu-poison/10 hover:bg-adu-poison/20 border border-adu-poison/20" },
  in_service: { label: "Done", color: "text-adu-busy", bg: "bg-adu-busy/10 hover:bg-adu-busy/20 border border-adu-busy/20" },
  completed: { label: "Checkout", color: "text-adu-zoom", bg: "bg-adu-zoom/10 hover:bg-adu-zoom/20 border border-adu-zoom/20" },
  checkout_pending: { label: "Checkout", color: "text-adu-zoom", bg: "bg-adu-zoom/10 hover:bg-adu-zoom/20 border border-adu-zoom/20" },
}

interface Props {
  appointment: AppointmentDetail
  onUpdate: () => void
  onCheckout?: (appointment: AppointmentDetail) => void
  onSelect?: (appointment: AppointmentDetail) => void
  onCustomerClick?: (id: string) => void
  onResizeStart?: (e: React.PointerEvent, appointment: AppointmentDetail) => void
  cardHeight?: number
}

export function AppointmentCardBase({ appointment, onUpdate, onCheckout, onSelect, onCustomerClick, onResizeStart, cardHeight = 60 }: Props) {
  const [acting, setActing] = useState(false)
  const accent = STATUS_ACCENT[appointment.status] || STATUS_ACCENT.booked
  const bgAccent = STATUS_BG[appointment.status] || STATUS_BG.booked
  const dot = STATUS_DOT[appointment.status] || STATUS_DOT.booked
  const label = STATUS_LABEL[appointment.status] || "Booked"
  const primary = PRIMARY_ACTION[appointment.status]

  const isShort = cardHeight < 48
  const isTall = cardHeight > 80

  const startTime = format(new Date(appointment.startsAt), "h:mm")
  const endTime = appointment.endsAt ? format(new Date(appointment.endsAt), "h:mm a") : ""
  const timeRange = endTime ? `${startTime} – ${endTime}` : format(new Date(appointment.startsAt), "h:mm a")
  const services = appointment.appointmentServices?.map((s) => s.service.name).join(", ") || ""

  // Intelligence
  const isVip = appointment.customer?.isVip
  const isFirstVisit = false // mocked for now
  const hasMembership = appointment.customer?.activeMemberships && appointment.customer.activeMemberships.length > 0
  const isCriticalHealth = appointment.customer?.relationshipHealth === "critical"
  const isLate = (appointment.status === "booked" || appointment.status === "confirmed") && new Date(appointment.startsAt) < new Date()
  
  // Note: For real conflict detection, we'd need schedule context. For now, we mock it.
  const hasConflict = false

  async function handleAction(action: () => Promise<unknown>, e: React.MouseEvent) {
    e.stopPropagation()
    if (acting) return
    setActing(true)
    try {
      await action()
      onUpdate()
    } finally {
      setActing(false)
    }
  }

  function handlePrimaryAction(e: React.MouseEvent) {
    e.stopPropagation()
    if (acting) return
    switch (appointment.status) {
      case "booked":
      case "confirmed":
        return handleAction(() => checkInAppointmentAction(appointment.id), e)
      case "checked_in":
        return handleAction(() => startServiceAction(appointment.id), e)
      case "in_service":
        return handleAction(() => completeAppointmentAction(appointment.id), e)
      case "completed":
      case "checkout_pending":
        if (onCheckout) onCheckout(appointment)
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
          data-id={appointment.id}
          className={`
            w-full h-full rounded-[12px] bg-[#1a1a1a]
            ${appointment.type !== "blocked" ? `border-l-[4px] ${accent}` : ""}
            transition-colors cursor-pointer text-left overflow-hidden
            relative group outline-none shadow-md border border-adu-border
          `}
        >
      {appointment.type !== "blocked" && (
        <div className={`absolute inset-0 pointer-events-none transition-colors ${bgAccent}`} />
      )}

      {appointment.type === "blocked" ? (
        <div className="w-full h-full px-3 py-2 flex flex-col justify-start items-start relative z-10" style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.08), rgba(255,255,255,0.08) 2px, transparent 2px, transparent 10px)" }} />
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
            <div className="flex items-center gap-2 h-full min-w-0 w-full">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <div 
                  className="flex items-center gap-1.5 cursor-pointer max-w-full"
                  onClick={(e) => { if (onCustomerClick && appointment.customer) { e.preventDefault(); e.stopPropagation(); onCustomerClick(appointment.customer.id); } }}
                >
                  {appointment.customer?.avatarUrl && (
                    <Avatar className="w-4 h-4 border border-adu-border shrink-0">
                      <AvatarImage src={appointment.customer.avatarUrl} />
                      <AvatarFallback className="bg-adu-surface0 text-[8px] text-adu-text">
                        {appointment.customer.fullName.substring(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <span className="text-caption2 font-medium text-adu-text hover:text-adu-periwinkle truncate">
                    {appointment.customer?.fullName}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-60 shrink-0">
                {isVip && <Star className="w-2.5 h-2.5 text-adu-rose fill-current" />}
                {isCriticalHealth && <AlertTriangle className="w-2.5 h-2.5 text-adu-warning" />}
                {isLate && <Clock className="w-2.5 h-2.5 text-adu-critical" />}
              </div>
              <span className="text-micro text-adu-text-muted shrink-0">{startTime}</span>
            </div>
          ) : (
            <>
              {/* Who & Badges */}
              <div className="flex items-center gap-1.5 mb-0.5 min-w-0 w-full">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <div 
                    className="flex items-center gap-1.5 cursor-pointer max-w-full"
                    onClick={(e) => { if (onCustomerClick && appointment.customer) { e.preventDefault(); e.stopPropagation(); onCustomerClick(appointment.customer.id); } }}
                  >
                    {appointment.customer?.avatarUrl && (
                      <Avatar className="w-5 h-5 border border-adu-border shrink-0">
                        <AvatarImage src={appointment.customer.avatarUrl} />
                        <AvatarFallback className="bg-adu-surface0 text-[8px] text-adu-text">
                          {appointment.customer.fullName.substring(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <span className="text-body font-semibold text-adu-text hover:text-adu-periwinkle truncate leading-tight">
                      {appointment.customer?.fullName}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 shrink-0">
                  {isVip && <span title="VIP" className="text-[8px] font-semibold text-adu-rose bg-adu-rose/10 px-1.5 py-px rounded-[12px] tracking-wider">VIP</span>}
                  {hasMembership && <span title="Member"><Crown className="w-3 h-3 text-adu-periwinkle opacity-80" /></span>}
                  {isFirstVisit && <span title="First Visit"><Sparkles className="w-3 h-3 text-adu-sky opacity-80" /></span>}
                  {isCriticalHealth && <span title="At Risk"><AlertTriangle className="w-3 h-3 text-adu-warning opacity-80" /></span>}
                  {isLate && <span title="Late Arrival"><Clock className="w-3 h-3 text-adu-critical opacity-80" /></span>}
                  {hasConflict && <span title="Conflict"><AlertTriangle className="w-3 h-3 text-adu-warning opacity-80" /></span>}
                </div>
              </div>

              {/* What & Who is responsible */}
              {services && (
                <p className="text-caption2 text-adu-text truncate leading-tight font-medium min-w-0 w-full">
                  {services} {isTall && appointment.primaryStaff && <span className="text-adu-text-secondary font-normal">· {appointment.primaryStaff.fullName.split(" ")[0]}</span>}
                </p>
              )}
              
              {/* Resource indicator */}
              {appointment.resource && (
                <p className="text-micro text-adu-text-muted mt-0.5 truncate min-w-0 w-full">
                  Resource: {appointment.resource.name}
                </p>
              )}
              
              <div className="flex gap-1 mt-1.5 flex-wrap">
                {isVip && (
                  <span className="bg-adu-periwinkle/10 text-adu-periwinkle text-micro font-semibold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                    VIP
                  </span>
                )}
                {hasMembership && (
                  <span className="bg-adu-sky/10 text-adu-sky text-micro font-semibold px-1.5 py-0.5 rounded-sm uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-2.5 h-2.5" />
                    Member
                  </span>
                )}
                {isCriticalHealth && (
                  <span className="bg-adu-critical/10 text-adu-critical text-micro font-semibold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                    At Risk
                  </span>
                )}
              </div>

              {/* Bottom Row: Time & Status */}
              <div className="flex items-center gap-1.5 mt-auto pt-1 opacity-60 group-hover:opacity-100 transition-opacity min-w-0 w-full">
                <span className="text-micro text-adu-text-muted shrink-0 font-medium transition-colors group-hover:text-adu-text-secondary">{timeRange}</span>
                <span className="flex-1 min-w-0" />
                
                <div className="flex items-center" title={label}>
                  <span className={`w-1.5 h-1.5 rounded-full ${dot} shrink-0`} />
                </div>
              </div>
            </>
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
          <TooltipContent side="right" align="start" className="p-0 border-0 bg-transparent shadow-none z-50">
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
    prev.cardHeight === next.cardHeight
  )
})
