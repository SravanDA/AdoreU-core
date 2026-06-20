"use client"

// AdoreU — Appointment Card (Schedule Excellence v1)
// Hierarchy: Customer → Service → Time → Status
// Left accent border in status color. State-based sizing.
// Click → detail drawer (via onSelect prop). Hover → primary action.

import { useState } from "react"
import { format } from "date-fns"
import {
  checkInAppointmentAction,
  startServiceAction,
  completeAppointmentAction,
} from "../actions/appointment.actions"
import type { AppointmentDetail } from "../types/appointment.types"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Left border accent colors per status
const STATUS_ACCENT: Record<string, string> = {
  booked: "border-l-adu-sky",
  confirmed: "border-l-adu-periwinkle",
  checked_in: "border-l-adu-mint",
  in_service: "border-l-adu-lavender",
  completed: "border-l-adu-positive",
  cancelled: "border-l-adu-critical",
  no_show: "border-l-adu-warning",
}

const STATUS_DOT: Record<string, string> = {
  booked: "bg-adu-sky",
  confirmed: "bg-adu-periwinkle",
  checked_in: "bg-adu-mint",
  in_service: "bg-adu-lavender",
  completed: "bg-adu-positive",
  cancelled: "bg-adu-critical",
  no_show: "bg-adu-warning",
}

const STATUS_LABEL: Record<string, string> = {
  booked: "Booked",
  confirmed: "Confirmed",
  checked_in: "Checked In",
  in_service: "In Service",
  completed: "Done",
  cancelled: "Cancelled",
  no_show: "No Show",
}

// Primary action per status
const PRIMARY_ACTION: Record<string, { label: string; color: string; bg: string }> = {
  booked: { label: "Check In", color: "text-adu-mint", bg: "bg-adu-mint/12 hover:bg-adu-mint/20" },
  confirmed: { label: "Check In", color: "text-adu-mint", bg: "bg-adu-mint/12 hover:bg-adu-mint/20" },
  checked_in: { label: "Start", color: "text-adu-lavender", bg: "bg-adu-lavender/12 hover:bg-adu-lavender/20" },
  in_service: { label: "Done", color: "text-adu-positive", bg: "bg-adu-positive/12 hover:bg-adu-positive/20" },
}

interface Props {
  appointment: AppointmentDetail
  onUpdate: () => void
  onCheckout?: (appointment: AppointmentDetail) => void
  onSelect?: (appointment: AppointmentDetail) => void
  onCustomerClick?: (id: string) => void
  onResizeStart?: (e: React.PointerEvent, appointment: AppointmentDetail) => void
  cardHeight?: number // px, from schedule-view
}

export function AppointmentCard({ appointment, onUpdate, onCheckout, onSelect, onCustomerClick, onResizeStart, cardHeight = 60 }: Props) {
  const [acting, setActing] = useState(false)
  const accent = STATUS_ACCENT[appointment.status] || STATUS_ACCENT.booked
  const dot = STATUS_DOT[appointment.status] || STATUS_DOT.booked
  const label = STATUS_LABEL[appointment.status] || "Booked"
  const primary = PRIMARY_ACTION[appointment.status]

  const isShort = cardHeight < 48
  const isTall = cardHeight > 80

  const startTime = format(new Date(appointment.startsAt), "h:mm")
  const endTime = appointment.endsAt ? format(new Date(appointment.endsAt), "h:mm a") : ""
  const timeRange = endTime ? `${startTime} – ${endTime}` : format(new Date(appointment.startsAt), "h:mm a")
  const services = appointment.appointmentServices?.map((s) => s.service.name).join(", ") || ""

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
    }
  }

  function handleClick() {
    if (onSelect) onSelect(appointment)
  }

  // DnD attributes (will be set by parent via props)
  const draggableProps = {
    draggable: true,
    // data-id for dnd-kit
    "data-id": appointment.id,
  }

  return (
    <TooltipProvider delay={400}>
      <Tooltip>
        <TooltipTrigger render={<div />}>
        <div
          role="button"
          tabIndex={0}
          onClick={handleClick}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick() }}
          {...draggableProps}
          className={`
            w-full h-full rounded-none 
            ${appointment.type !== "blocked" ? `border-l-[3px] ${accent}` : ""}
            bg-adu-surface/80 hover:bg-adu-surface
            transition-all cursor-pointer text-left overflow-hidden
            relative group outline-none active:scale-[0.98]
          `}
        >
          {appointment.type === "blocked" ? (
            <div 
              className="w-full h-full relative overflow-hidden p-3 flex flex-col justify-start items-start border border-white/[0.02]"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.03)" }}
            >
              {/* Subtle diagonal stripes for blocked visual */}
              <div 
                className="absolute inset-0 opacity-10 pointer-events-none" 
                style={{ 
                  backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.08), rgba(255,255,255,0.08) 2px, transparent 2px, transparent 10px)" 
                }} 
              />
              <div className="relative z-10 flex flex-col items-start text-left w-full gap-0.5">
                <span className="text-[14px] font-medium text-white mb-0.5">Block</span>
                {!isShort && (
                  <>
                    <span className="text-[12px] text-adu-text-muted">
                      {appointment.notes?.replace("BLOCKED: ", "") || "Break"}
                    </span>
                    <span className="text-[12px] text-adu-text-muted mt-0.5">
                      {timeRange.toLowerCase().replace("am", "am").replace("pm", "pm")}
                    </span>
                  </>
                )}
              </div>
            </div>
          ) : (
      <div className="px-2.5 py-1.5 h-full flex flex-col justify-center">
        {/* ─── SHORT CARD: single line ─── */}
        {isShort ? (
          <div className="flex items-center gap-2">
            <span 
              onClick={(e) => { if (onCustomerClick && appointment.customer) { e.stopPropagation(); onCustomerClick(appointment.customer.id); } }}
              className="text-[12px] font-medium text-white hover:text-adu-periwinkle truncate flex-1 transition-colors"
            >
              {appointment.customer?.fullName}
            </span>
            <span className="text-[10px] text-adu-text-muted shrink-0">{startTime}</span>
          </div>
        ) : (
          <>
            {/* ─── CUSTOMER NAME (hero) ─── */}
            <div className="flex items-center gap-1.5 mb-0.5">
              <span 
                onClick={(e) => { if (onCustomerClick && appointment.customer) { e.stopPropagation(); onCustomerClick(appointment.customer.id); } }}
                className="text-[14px] font-semibold text-white hover:text-adu-periwinkle truncate flex-1 leading-tight transition-colors"
              >
                {appointment.customer?.fullName}
              </span>
              {appointment.customer?.isVip && (
                <span className="text-[8px] font-bold text-adu-rose bg-adu-rose/10 px-1.5 py-px rounded-none tracking-wider shrink-0">VIP</span>
              )}
            </div>

            {/* ─── SERVICE (secondary) ─── */}
            {services && (
              <p className="text-[12px] text-adu-text-secondary truncate leading-tight">{services}</p>
            )}

            {/* ─── TIME (tertiary) ─── */}
            <div className="flex items-center gap-1.5 mt-auto pt-0.5">
              <span className="text-[11px] text-adu-text-muted">{timeRange}</span>
              <span className="flex-1" />
              <span className={`w-1.5 h-1.5 rounded-full ${dot} shrink-0`} />
              <span className="text-[9px] text-adu-text-muted">{label}</span>
            </div>

            {/* ─── TALL CARD EXTRAS ─── */}
            {isTall && appointment.primaryStaff && (
              <p className="text-[10px] text-adu-text-muted mt-0.5">with {appointment.primaryStaff.fullName.split(" ")[0]}</p>
            )}
          </>
        )}
      </div>
      )}

      {/* Resize handle – visible on hover */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize opacity-0 group-hover:opacity-100" 
        data-resize-handle
        onPointerDown={(e) => {
          e.stopPropagation()
          if (onResizeStart) onResizeStart(e, appointment)
        }}
      ></div>

      {/* ─── Primary action on hover ─── */}
      {primary && !acting && !isShort && (
        <button
          onClick={handlePrimaryAction}
          className={` absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-none text-[9px] font-semibold ${primary.color} ${primary.bg} opacity-0 group-hover:opacity-100 transition-opacity`}
        >
          {primary.label}
        </button>
      )}

      {/* ─── Loading overlay ─── */}
      {acting && (
        <div className="absolute inset-0 bg-adu-background/40 rounded-none overflow-hidden flex items-center justify-center pointer-events-none">
          <div className="absolute inset-0 adu-shimmer opacity-50" />
        </div>
      )}
        </div>
        </TooltipTrigger>
        {appointment.type !== "blocked" && (
          <TooltipContent side="right" align="start" className="w-64 bg-adu-surface border border-adu-border p-3 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[14px] font-semibold text-white">{appointment.customer?.fullName}</p>
              {appointment.customer?.isVip && (
                <span className="text-[9px] font-bold text-adu-rose bg-adu-rose/10 px-1.5 py-0.5 rounded-none uppercase tracking-wider">VIP</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-adu-periwinkle font-medium">{appointment.customer?.phone}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
              <p className="text-[11px] text-adu-text-muted">Health: {appointment.customer?.relationshipHealth}</p>
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  )
}
