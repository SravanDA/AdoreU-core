"use client"

// AdoreU — Front Desk Operations Panel
// Slide-over sheet showing today's actionable appointments by state.

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { format } from "date-fns"
import type { AppointmentDetail } from "../types/appointment.types"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointments: AppointmentDetail[]
  onSelect: (appointment: AppointmentDetail) => void
  onCheckout: (appointment: AppointmentDetail) => void
  onCustomerClick: (id: string) => void
}

export function OperationsPanelSheet({ open, onOpenChange, appointments, onSelect, onCheckout, onCustomerClick }: Props) {
  const now = Date.now()
  const arrivingSoon = appointments.filter(a => 
    (a.status === "booked" || a.status === "confirmed") && 
    (new Date(a.startsAt).getTime() - now < 30 * 60000)
  ).sort((a,b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  
  const active = appointments.filter(a => a.status === "checked_in" || a.status === "in_service")
    .sort((a,b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
  
  const readyForCheckout = appointments.filter(a => a.status === "completed")
    .sort((a,b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px] bg-adu-background p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4">
          <SheetTitle className="text-[1.3rem] font-semibold text-adu-text tracking-tight">Operations</SheetTitle>
          <p className="text-caption text-adu-text-secondary mt-1">Today's actionable statuses</p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-8">
          
          {/* Arriving Soon */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-periwinkle" />
              <h3 className="text-micro uppercase tracking-wider text-adu-text font-semibold">Arriving Soon ({arrivingSoon.length})</h3>
            </div>
            {arrivingSoon.length === 0 ? (
              <p className="text-caption2 text-adu-text-muted italic border border-dashed border-adu-border p-3 text-center">No immediate arrivals.</p>
            ) : (
              <div className="space-y-2">
                {arrivingSoon.map(a => (
                  <div 
                    role="button" 
                    tabIndex={0}
                    key={a.id} 
                    onClick={() => { onOpenChange(false); onSelect(a); }} 
                    className="w-full text-left bg-adu-surface rounded-[20px] p-3 border border-transparent hover:border-adu-periwinkle/30 transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-white/10"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span 
                        onClick={(e) => { e.stopPropagation(); if (a.customer?.id) onCustomerClick(a.customer.id); }}
                        className={`text-body font-medium text-adu-text ${a.customer?.id ? "hover:text-adu-periwinkle cursor-pointer" : "cursor-default"} transition-colors`}
                      >
                        {a.customer?.fullName || "Walk-in"}
                      </span>
                      <span className="text-micro text-adu-text-secondary mt-0.5">{format(new Date(a.startsAt), "h:mm a")}</span>
                    </div>
                    <p className="text-caption2 text-adu-text-secondary truncate">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                    <p className="text-micro text-adu-text-muted mt-1.5 uppercase tracking-wider font-semibold">with {a.primaryStaff.fullName.split(" ")[0]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active / In Service */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-lavender" />
              <h3 className="text-micro uppercase tracking-wider text-adu-text font-semibold">Active / In Service ({active.length})</h3>
            </div>
            {active.length === 0 ? (
              <p className="text-caption2 text-adu-text-muted italic border border-dashed border-adu-border p-3 text-center">No active services.</p>
            ) : (
              <div className="space-y-2">
                {active.map(a => (
                  <div 
                    role="button"
                    tabIndex={0}
                    key={a.id} 
                    onClick={() => { onOpenChange(false); onSelect(a); }} 
                    className="w-full text-left bg-adu-surface rounded-[20px] p-3 border border-transparent hover:border-adu-lavender/30 transition-colors relative overflow-hidden group cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-white/10"
                  >
                    {a.status === "checked_in" && <div className="absolute top-0 left-0 w-1 h-full bg-adu-mint" />}
                    {a.status === "in_service" && <div className="absolute top-0 left-0 w-1 h-full bg-adu-lavender" />}
                    <div className="flex justify-between items-start mb-1 pl-2">
                      <span 
                        onClick={(e) => { e.stopPropagation(); if (a.customer?.id) onCustomerClick(a.customer.id); }}
                        className={`text-body font-medium text-adu-text ${a.customer?.id ? "hover:text-adu-periwinkle cursor-pointer" : "cursor-default"} transition-colors`}
                      >
                        {a.customer?.fullName || "Walk-in"}
                      </span>
                      <span className="text-micro font-semibold tracking-wider uppercase text-adu-text-muted mt-0.5">{a.status === "checked_in" ? "Waiting" : "Service"}</span>
                    </div>
                    <p className="text-caption2 text-adu-text-secondary pl-2 truncate">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                    <p className="text-micro text-adu-text-muted mt-1.5 pl-2 uppercase tracking-wider font-semibold">with {a.primaryStaff.fullName.split(" ")[0]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ready for Checkout */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-adu-positive" />
              <h3 className="text-micro uppercase tracking-wider text-adu-text font-semibold">Ready for Checkout ({readyForCheckout.length})</h3>
            </div>
            {readyForCheckout.length === 0 ? (
              <p className="text-caption2 text-adu-text-muted italic border border-dashed border-adu-border p-3 text-center">Queue clear.</p>
            ) : (
              <div className="space-y-2">
                {readyForCheckout.map(a => (
                  <div 
                    role="button"
                    tabIndex={0}
                    key={a.id} 
                    onClick={() => { onOpenChange(false); onCheckout(a); }} 
                    className="w-full text-left bg-adu-positive/10 rounded-[20px] p-3 border border-adu-positive/20 hover:bg-adu-positive/15 transition-colors cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-adu-positive/50"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span 
                        onClick={(e) => { e.stopPropagation(); if (a.customer?.id) onCustomerClick(a.customer.id); }}
                        className={`text-body font-medium text-adu-text ${a.customer?.id ? "hover:text-adu-periwinkle cursor-pointer" : "cursor-default"} transition-colors`}
                      >
                        {a.customer?.fullName || "Walk-in"}
                      </span>
                      <span className="text-caption2 font-semibold text-adu-positive mt-0.5">
                        <CurrencyDisplay amount={a.appointmentServices.reduce((sum, s) => sum + Number(s.price), 0).toLocaleString("en-IN")} />
                      </span>
                    </div>
                    <p className="text-caption2 text-adu-positive/70 truncate">{a.appointmentServices.map(s => s.service.name).join(", ")}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </SheetContent>
    </Sheet>
  )
}
