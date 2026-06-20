"use client"

// AdoreU — Front Desk Operations Panel
// Slide-over sheet showing today's actionable appointments by state.

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { format } from "date-fns"
import type { AppointmentDetail } from "../types/appointment.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointments: AppointmentDetail[]
  onSelect: (appointment: AppointmentDetail) => void
  onCheckout: (appointment: AppointmentDetail) => void
  onCustomerClick: (id: string) => void
}

export function OperationsPanelSheet({ open, onOpenChange, appointments, onSelect, onCheckout, onCustomerClick }: Props) {
  // We only care about actionable states
  const waiting = appointments.filter(a => a.status === "checked_in")
  const inService = appointments.filter(a => a.status === "in_service")
  
  // Ready for checkout = completed
  // (In a real app, we'd also check if balanceDue > 0, but for now 'completed' is the proxy)
  const readyForCheckout = appointments.filter(a => a.status === "completed")

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4">
          <SheetTitle className="text-[1.3rem] font-semibold text-white tracking-tight">Operations</SheetTitle>
          <p className="text-[13px] text-adu-text-secondary mt-1">Today's actionable statuses</p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-8">
          
          {/* Waiting */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-mint" />
              <h3 className="text-[11px] uppercase tracking-wider text-white font-semibold">Waiting ({waiting.length})</h3>
            </div>
            {waiting.length === 0 ? (
              <p className="text-[12px] text-adu-text-muted italic">No one waiting.</p>
            ) : (
              <div className="space-y-2">
                {waiting.map(a => (
                  <button key={a.id} onClick={() => { onOpenChange(false); onSelect(a); }} className="w-full text-left bg-adu-surface rounded-none p-3 border border-transparent hover:border-adu-mint/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span 
                        onClick={(e) => { e.stopPropagation(); onCustomerClick(a.customer.id); }}
                        className="text-[14px] font-medium text-white hover:text-adu-periwinkle transition-colors"
                      >
                        {a.customer.fullName}
                      </span>
                      <span className="text-[10px] text-white/50">{format(new Date(a.startsAt), "h:mm a")}</span>
                    </div>
                    <p className="text-[12px] text-adu-text-secondary">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                    <p className="text-[11px] text-adu-text-muted mt-1.5">with {a.primaryStaff.fullName.split(" ")[0]}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* In Service */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-lavender" />
              <h3 className="text-[11px] uppercase tracking-wider text-white font-semibold">In Service ({inService.length})</h3>
            </div>
            {inService.length === 0 ? (
              <p className="text-[12px] text-adu-text-muted italic">No active services.</p>
            ) : (
              <div className="space-y-2">
                {inService.map(a => (
                  <button key={a.id} onClick={() => { onOpenChange(false); onSelect(a); }} className="w-full text-left bg-adu-surface rounded-none p-3 border border-transparent hover:border-adu-lavender/30 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span 
                        onClick={(e) => { e.stopPropagation(); onCustomerClick(a.customer.id); }}
                        className="text-[14px] font-medium text-white hover:text-adu-periwinkle transition-colors"
                      >
                        {a.customer.fullName}
                      </span>
                    </div>
                    <p className="text-[12px] text-adu-text-secondary">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                    <p className="text-[11px] text-adu-text-muted mt-1.5">with {a.primaryStaff.fullName.split(" ")[0]}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ready for Checkout */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-positive" />
              <h3 className="text-[11px] uppercase tracking-wider text-white font-semibold">Ready for Checkout ({readyForCheckout.length})</h3>
            </div>
            {readyForCheckout.length === 0 ? (
              <p className="text-[12px] text-adu-text-muted italic">Queue clear.</p>
            ) : (
              <div className="space-y-2">
                {readyForCheckout.map(a => (
                  <button key={a.id} onClick={() => { onOpenChange(false); onCheckout(a); }} className="w-full text-left bg-adu-positive/10 rounded-none p-3 border border-adu-positive/20 hover:bg-adu-positive/15 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span 
                        onClick={(e) => { e.stopPropagation(); onCustomerClick(a.customer.id); }}
                        className="text-[14px] font-medium text-white hover:text-adu-periwinkle transition-colors"
                      >
                        {a.customer.fullName}
                      </span>
                      <span className="text-[12px] font-semibold text-adu-positive">
                        ₹{a.appointmentServices.reduce((sum, s) => sum + Number(s.price), 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-[12px] text-adu-positive/70">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      </SheetContent>
    </Sheet>
  )
}
