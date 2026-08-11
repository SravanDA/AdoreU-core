"use client"

import { Button } from "@/components/ui/button"
import { ChevronDown, Plus, X, CalendarCheck, ThumbsUp, MapPin, Play, EyeOff, CalendarX2, Check, User, ArrowLeft } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { usePermissions, RequirePermission } from "@/lib/permissions"

interface Props {
  appointment: any
  onClose: () => void
  onCheckout: () => void
  onAction: (action: string) => void
  onAddService?: () => void
  isReceiptMode?: boolean
}

function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m ? `${h}h ${m}min` : `${h}h`
  }
  return `${minutes}min`
}

/**
 * Appointment Summary Panel (right side).
 * Shows date/time header, service list, totals, and actions.
 * This is the "summary" view in the Fresha UX pattern — 
 * displayed after at least one service has been selected.
 */
export function ServiceDetailPanel({ appointment, onClose, onCheckout, onAction, onAddService, isReceiptMode }: Props) {
  const { hasPermission } = usePermissions()
  const isReadOnly = hasPermission("appointments:appointment_visibility.read_only_appointments")

  if (!appointment) return null
  const services = appointment.appointmentServices || []
  const grandTotal = services.reduce((sum: number, s: any) => sum + Number(s.price), 0)
  const totalDuration = services.reduce((sum: number, s: any) => sum + s.durationMinutes, 0)
  
  // ─── RECEIPT MODE ────────────────────────────────────────────
  if (isReceiptMode) {
    return (
      <div className="flex-1 flex flex-col relative h-full" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        <div className="p-4 flex justify-between items-center" style={{ borderBottom: '0.5px solid var(--border)' }}>
          <div className="flex items-center gap-2">
            <span 
              className="px-2.5 py-1 text-[11px] font-medium flex items-center gap-1.5 uppercase tracking-tight"
              style={{ background: 'var(--surface)', color: 'var(--adu-positive)', border: '1px solid var(--surface)', borderRadius: '4px' }}
            >
              <Check className="w-3.5 h-3.5" /> COMPLETED
            </span>
          </div>
          <Button 
            className="h-10 px-4 font-medium text-[13px]"
            style={{ background: 'var(--foreground)', color: 'var(--adu-text-inverse)', borderRadius: '9999px' }}
            onClick={() => onAction("rebook")}
          >
            Rebook
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
          <h2 className="text-[24px] mb-1" style={{ fontWeight: 510, letterSpacing: '-0.288px', color: 'var(--foreground)' }}>Sale</h2>
          <p className="mb-8" style={{ color: 'var(--adu-text-muted)', fontSize: '13px' }}>
            {format(new Date(appointment.startsAt), "EEE, MMM d, yyyy")} • {appointment.primaryStaff?.fullName || "Staff"}
          </p>
          
          <div className="p-3 flex items-center gap-3 mb-6" style={{ background: 'var(--adu-surface)', borderRadius: '6px', border: '1px solid var(--border)' }}>
            <div className="w-5 h-5 flex items-center justify-center" style={{ borderRadius: '6px', background: 'var(--adu-surface-hover)' }}>
              <User className="w-4 h-4" style={{ color: 'var(--adu-text-muted)' }} />
            </div>
            <h3 className="font-medium" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>
              {appointment.customer?.fullName || "Quick Sale"}
            </h3>
          </div>
          
          <div style={{ background: 'var(--adu-surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div className="px-4 py-3" style={{ borderBottom: '0.5px solid var(--border)' }}>
              <div className="flex justify-between items-center">
                <h3 style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>Sale #1</h3>
                <span style={{ color: 'var(--adu-text-muted)', fontSize: '12px' }}>{format(new Date(appointment.startsAt), "d MMM, h:mma")}</span>
              </div>
            </div>
            
            <div className="px-4 py-3 flex flex-col gap-3" style={{ borderBottom: '0.5px solid var(--border)' }}>
              {services.map((svc: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <h4 style={{ fontWeight: 510, fontSize: '14px', color: 'var(--foreground)' }}>{svc.service?.name || "Service"}</h4>
                    <p style={{ color: 'var(--adu-text-muted)', fontSize: '13px' }}>
                      {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • {formatDuration(svc.durationMinutes)} • {svc.staff?.[0]?.staff?.fullName || appointment.primaryStaff?.fullName || "Staff"}
                    </p>
                  </div>
                  <CurrencyDisplay amount={svc.price} className="font-medium text-white" />
                </div>
              ))}
            </div>
            
            <div className="px-4 py-3 flex flex-col gap-2" style={{ borderBottom: '0.5px solid var(--border)' }}>
              <div className="flex justify-between items-center" style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>
                <span>Subtotal</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
              <div className="flex justify-between items-center mt-1" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>
                <span>Total</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
            </div>
            
            <div className="px-4 py-3">
              <div className="flex justify-between items-center" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>
                <span>Payment</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
              <p className="mt-1" style={{ color: 'var(--adu-text-muted)', fontSize: '13px' }}>{format(new Date(), "EEE d MMM yyyy 'at' h:mma")}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ─── STATUS OPTIONS ──────────────────────────────────────────
  const STATUS_OPTIONS = [
    { key: "booked", label: "Booked", icon: CalendarCheck },
    { key: "confirmed", label: "Confirmed", icon: ThumbsUp },
    { key: "checked_in", label: "Arrived", icon: MapPin },
    { key: "in_service", label: "Started", icon: Play },
    { key: "no_show", label: "No-show", icon: EyeOff, destructive: true },
    { key: "cancelled", label: "Cancel", icon: CalendarX2, destructive: true },
  ]
  const currentStatus = STATUS_OPTIONS.find(s => s.key === appointment.status) || STATUS_OPTIONS[0]

  // ─── APPOINTMENT SUMMARY VIEW ────────────────────────────────
  return (
    <div className="flex-1 flex flex-col relative h-full" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
      {/* Date/Time Header */}
      <div className="px-6 pt-8 pb-4 flex flex-col gap-1">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h2 
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity leading-none"
              style={{ fontSize: '24px', fontWeight: 510, letterSpacing: '-0.288px', color: 'var(--foreground)' }}
            >
              {format(new Date(appointment.startsAt), "EEE d MMM")} 
              <ChevronDown className="w-4 h-4" style={{ color: 'var(--adu-text-muted)' }} />
            </h2>
            <p className="mt-2" style={{ fontSize: '13px', color: 'var(--adu-text-muted)', fontWeight: 400 }}>
              {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} · Doesn't repeat
            </p>
          </div>
          
          {/* Status Dropdown */}
          <Popover>
            <PopoverTrigger 
              className="flex items-center gap-1.5 px-4 py-1 h-10 text-[12px] font-medium transition-colors cursor-pointer"
              style={{ 
                borderRadius: '9999px', 
                border: '1px solid var(--border)', 
                background: 'transparent',
                color: 'var(--foreground)'
              }}
            >
              {currentStatus.label} <ChevronDown className="w-3 h-3" style={{ color: 'var(--adu-text-muted)' }} />
            </PopoverTrigger>
            <PopoverContent 
              align="end" 
              className="w-44 p-1 flex flex-col gap-0.5"
              style={{ 
                background: 'var(--adu-surface-hover)', 
                border: '1px solid var(--border)', 
                borderRadius: '12px',
                boxShadow: 'var(--surface) 0px 4px 32px 0px'
              }}
            >
              {STATUS_OPTIONS.map(opt => {
                const Icon = opt.icon
                return (
                  <Button 
                    variant="ghost"
                    key={opt.key}
                    onClick={() => {
                      onAction(`status:${opt.key}`)
                      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
                    }}
                    className="w-full justify-start flex items-center gap-2 px-2 py-1.5 text-[13px] font-medium transition-colors"
                    style={{ 
                      borderRadius: '8px',
                      color: opt.destructive ? 'var(--adu-critical)' : 'var(--foreground)',
                      background: 'transparent'
                    }}
                  >
                    <Icon className="w-4 h-4 opacity-60" />
                    {opt.label}
                    {opt.key === appointment.status && <Check className="w-3.5 h-3.5 ml-auto" style={{ color: 'var(--foreground)' }} />}
                  </Button>
                )
              })}
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Services Section */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 hide-scrollbar">
        <h3 className="mb-4" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>Services</h3>
        
        <div className="flex flex-col gap-0 pb-4">
          {services.length === 0 ? (
            <div 
              className="flex flex-col items-center justify-center py-8 text-center"
              style={{ borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--adu-surface)' }}
            >
              <span style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>No services added</span>
            </div>
          ) : (
            (() => {
              let currentStartTime = new Date(appointment.startsAt)
              return services.map((svc: any, idx: number) => {
                const isLast = idx === services.length - 1
                const serviceStaff = svc.staff?.[0]?.staff || appointment.primaryStaff
                const startTime = currentStartTime
                currentStartTime = new Date(currentStartTime.getTime() + (svc.durationMinutes || 0) * 60000)
                
                return (
                  <div key={idx} className="relative flex items-start pb-4">
                    {/* Timeline visual */}
                    <div className="absolute left-0 top-0 bottom-0 flex flex-col items-center" style={{ width: '16px' }}>
                      <div className="w-2 h-2 mt-1.5 rounded-full z-10" style={{ background: 'var(--adu-sky)', boxShadow: '0 0 0 4px var(--background)' }} />
                      <div className="w-[1px] h-full absolute top-2" style={{ background: 'var(--border)' }} />
                    </div>
                    
                    {/* Service Card */}
                    <div className="flex-1 pl-7 flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span style={{ fontSize: '13px', fontWeight: 510, color: 'var(--foreground)' }}>
                            {format(startTime, "h:mma").toLowerCase()}
                          </span>
                      </div>
                      <h4 style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>
                        {svc.service?.name || "Service"}
                      </h4>
                      <p className="mt-1" style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>
                        {formatDuration(svc.durationMinutes)} · {serviceStaff?.fullName || "Staff"}
                      </p>
                    </div>
                    <CurrencyDisplay 
                      amount={svc.price} 
                      className="font-medium shrink-0 text-[15px] text-white"
                    />
                  </div>
                </div>
              )
            })
            })()
          )}
          
          {services.length > 0 && (
            <div className="relative flex items-start mt-2">
              <div className="absolute left-0 top-0 flex flex-col items-center" style={{ width: '16px' }}>
                <div className="w-2 h-2 mt-1.5 rounded-full z-10" style={{ background: 'var(--border)', boxShadow: '0 0 0 4px var(--background)' }} />
              </div>
              <div className="flex-1 pl-7">
                <span style={{ fontSize: '13px', fontWeight: 510, color: 'var(--muted-foreground)' }}>
                  Finish at {format(new Date(new Date(appointment.startsAt).getTime() + totalDuration * 60000), "h:mma").toLowerCase()}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Add service pill */}
        {!isReadOnly && (
          <button 
            onClick={onAddService}
            className="mt-4 flex items-center gap-2 h-10 px-4 text-[13px] font-medium transition-colors hover:opacity-80"
            style={{ 
              borderRadius: '9999px', 
              border: '1px solid var(--border)', 
              background: 'transparent',
              color: 'var(--foreground)'
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add service
          </button>
        )}

        {/* Total duration */}
        {services.length > 0 && totalDuration > 0 && (
          <div className="flex justify-end mt-2">
            <span style={{ fontSize: '12px', color: 'var(--adu-text-muted)' }}>{formatDuration(totalDuration)}</span>
          </div>
        )}
      </div>

      {/* Footer: Totals + Actions */}
      <div className="px-6 py-5" style={{ borderTop: '0.5px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-1">
          <span style={{ fontSize: '13px', color: 'var(--muted-foreground)' }}>Total</span>
          <CurrencyDisplay amount={grandTotal} className="text-[13px] text-muted-foreground" />
        </div>
        <div 
          className="flex justify-between items-center mb-5 cursor-pointer hover:opacity-80"
          onClick={onCheckout}
        >
          <span className="flex items-center gap-1" style={{ fontSize: '16px', fontWeight: 510, color: 'var(--foreground)' }}>
            To pay <ChevronDown className="w-3.5 h-3.5 rotate-[-90deg]" style={{ color: 'var(--adu-text-muted)' }} />
          </span>
          <CurrencyDisplay amount={grandTotal} className="text-[16px] font-medium text-white" />
        </div>

        <div className="flex items-center gap-3">
          {/* More actions */}
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 rounded-full"
            onClick={() => onAction("more")}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
          </Button>

          <RequirePermission code="billing:billing_controls.bill_edit" fallback={
            <Button disabled variant="outline" className="flex-1 rounded-full">
              Checkout
            </Button>
          }>
            <Button 
              variant="outline"
              onClick={onCheckout}
              className="flex-1 rounded-full"
            >
              Checkout
            </Button>
          </RequirePermission>

          <Button 
            variant="default"
            onClick={onClose}
            className="flex-1 rounded-full"
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}
