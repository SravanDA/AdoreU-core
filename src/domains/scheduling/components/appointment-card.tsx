"use client"

// AdoreU — Appointment Card (Schedule Excellence v1)
// Hierarchy: Customer → Service → Time → Status
// Includes Rapid Action Layer and Schedule Intelligence.

import { memo } from "react"
import { format } from "date-fns"
import {
  AlertTriangle, Clock, Star, CalendarCheck, ThumbsUp, MapPin, EyeOff, CalendarX2, Check, Play
} from "lucide-react"
import type { AppointmentDetail } from "../types/appointment.types"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CustomerHoverCardContent } from "@/domains/guest/components/customer-hover-card"
import { cn } from "@/lib/utils"

const STATUS_CARD_STYLES: Record<string, { bg: string; border: string; text: string }> = {
  booked:           { bg: "var(--adu-sky)", border: "var(--adu-sky)", text: "var(--adu-surface)" },  // Blue
  pending_deposit:  { bg: "var(--adu-sky)", border: "var(--adu-sky)", text: "var(--adu-surface)" },  // Blue
  confirmed:        { bg: "var(--adu-lavender)", border: "var(--adu-lavender)", text: "var(--adu-surface)" },  // Lavender
  checked_in:       { bg: "var(--adu-warning)", border: "var(--adu-warning)", text: "var(--adu-surface)" },  // Yellow
  in_service:       { bg: "var(--adu-positive)", border: "var(--adu-positive)", text: "var(--adu-surface)" },  // Green (Started)
  service_complete: { bg: "var(--adu-surface-active)", border: "var(--adu-surface-active)", text: "var(--adu-text)" },  // Gray
  checkout_pending: { bg: "var(--adu-surface-active)", border: "var(--adu-surface-active)", text: "var(--adu-text)" },  // Gray
  completed:        { bg: "var(--adu-surface-active)", border: "var(--adu-surface-active)", text: "var(--adu-text)" },  // Gray
  no_show:          { bg: "var(--adu-critical)", border: "var(--adu-critical)", text: "var(--adu-surface)" },  // Red
  cancelled:        { bg: "var(--adu-surface-hover)", border: "var(--adu-border)", text: "var(--adu-text)" },  // Muted
}

// Linear-inspired status progress icons — matching the dropdown
function StatusIcon({ status }: { status: string }) {
  const iconProps = { className: "w-[13px] h-[13px] stroke-[2.5]" }
  switch (status) {
    case "booked":
    case "pending_deposit":
      return <CalendarCheck {...iconProps} />
    case "confirmed":
      return <ThumbsUp {...iconProps} />
    case "checked_in":
      return <MapPin {...iconProps} />
    case "in_service":
      return <Play {...iconProps} className="w-[13px] h-[13px] fill-current stroke-[2]" />
    case "service_complete":
    case "checkout_pending":
    case "completed":
      return <Check {...iconProps} className="w-[14px] h-[14px] stroke-[3]" />
    case "no_show":
      return <EyeOff {...iconProps} />
    case "cancelled":
      return <CalendarX2 {...iconProps} />
    default:
      return null
  }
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

export function AppointmentCardBase({ appointment, onSelect, onCustomerClick, onResizeStart, cardHeight = 60, subServices, customStartTime, customEndTime }: Props) {
  // Status-based styling
  const statusStyle = STATUS_CARD_STYLES[appointment.status] || STATUS_CARD_STYLES.booked
  const isNoShow = appointment.status === "no_show"
  const isCancelled = appointment.status === "cancelled"
  const isCompleted = appointment.status === "completed"

  const isShort = cardHeight < 48

  const startTimeObj = customStartTime || new Date(appointment.startsAt)
  const startTime = format(startTimeObj, "h:mm")
  const endTimeObj = customEndTime || (appointment.endsAt ? new Date(appointment.endsAt) : null)
  const endTime = endTimeObj ? format(endTimeObj, "h:mm") : ""
  
  // Fresha time format: "10:00 - 10:15"
  const timeRange = endTime ? `${startTime} - ${endTime}` : startTime
  
  const targetServices = subServices || appointment.appointmentServices || []
  const services = targetServices.map((s: any) => s.service?.name).join(", ") || ""

  // Intelligence
  const isVip = appointment.customer?.isVip
  const isCriticalHealth = appointment.customer?.relationshipHealth === "critical"
  const isLate = (appointment.status === "booked" || appointment.status === "confirmed") && new Date(appointment.startsAt) < new Date()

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
          style={{
            ...(appointment.type !== "blocked" ? {
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
            } : {}),
          }}
          className={cn(
            "w-full h-full rounded-[2px] transition-colors cursor-pointer text-left overflow-hidden relative group outline-none",
            appointment.type === "blocked" ? "bg-adu-surface border border-adu-border" : "",
            isCompleted && "opacity-70",
            isCancelled && "line-through",
          )}
        >

      {appointment.type === "blocked" ? (
        <div className="w-full h-full px-3 py-2 flex flex-col justify-start items-start relative z-10" style={{ backgroundColor: "color-mix(in srgb, var(--foreground) 3%, transparent)" }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--foreground) 8%, transparent), color-mix(in srgb, var(--foreground) 8%, transparent) 2px, transparent 2px, transparent 10px)" }} />
          <div className="relative z-10 flex flex-col items-start text-left w-full gap-0.5">
            <span className="text-caption font-medium text-adu-text mb-0.5 leading-tight">Block</span>
            {!isShort && (
              <>
                <span className="text-micro text-adu-text-muted leading-tight truncate w-full">{appointment.notes?.replace("BLOCKED: ", "") || "Break"}</span>
                <span className="text-micro text-adu-text-muted mt-0.5 leading-tight">{timeRange}</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="px-2 py-1.5 h-full flex flex-col justify-start min-w-0 overflow-hidden relative z-10">
          {/* Status indicator — top-right (Fresha-style) */}
          <div className="absolute top-1.5 right-1.5 z-20">
             <StatusIcon status={appointment.status} />
          </div>
          
          <div className="flex flex-col h-full min-w-0 w-full text-[11px] leading-tight pr-5">
            {/* Top Line: Time - Time Name */}
            <div className="flex items-center gap-1 w-full min-w-0">
               <span className="font-medium truncate">
                 {timeRange} {appointment.customer?.fullName || "Quick Sale"}
               </span>
               <div className="flex items-center gap-1 shrink-0">
                 {isVip && <Star className="w-2.5 h-2.5 fill-current" />}
                 {isCriticalHealth && <AlertTriangle className="w-2.5 h-2.5" />}
                 {isLate && <Clock className="w-2.5 h-2.5" />}
               </div>
            </div>
            
            {/* Second Line: Service Name */}
            {!isShort && services && (
              <div className="truncate w-full mt-1 font-normal opacity-90">
                {services}
              </div>
            )}
          </div>

          {/* Resize handle */}
          <div className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100" data-resize-handle onPointerDown={(e) => { e.stopPropagation(); if (onResizeStart) onResizeStart(e, appointment); }} />
        </div>
      )}
        </TooltipTrigger>
        {appointment.type !== "blocked" && appointment.customer && (
          <TooltipContent side="right" align="start" className="p-0 border-0 bg-transparent z-50">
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
