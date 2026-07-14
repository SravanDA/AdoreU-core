"use client"

import { Button } from "@/components/ui/button"
import { ChevronDown, MoreHorizontal, Plus, X, Search } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { FileText, ClipboardList, Activity, RefreshCw, Users } from "lucide-react"

interface Props {
  appointment: any
  onClose: () => void
  onCheckout: () => void
  onAction: (action: string) => void
  onAddService?: () => void
}

export function ServiceDetailPanel({ appointment, onClose, onCheckout, onAction, onAddService }: Props) {
  if (!appointment) return null

  const services = appointment.appointmentServices || []
  const grandTotal = services.reduce((sum: number, s: any) => sum + Number(s.price), 0)

  const STATUS_LABELS: Record<string, string> = {
    booked: "Booked",
    confirmed: "Confirmed",
    checked_in: "Checked In",
    in_service: "In Service",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No Show"
  }

  const STATUS_COLORS: Record<string, string> = {
    booked: "bg-adu-zoom",
    confirmed: "bg-adu-fluff",
    checked_in: "bg-adu-meeting",
    in_service: "bg-adu-poison",
    completed: "bg-adu-busy",
    cancelled: "bg-adu-giraffe",
    no_show: "bg-adu-surface0"
  }

  return (
    <div className="flex-1 bg-adu-background flex flex-col relative h-full">
      {/* Top Header */}
      <div className="p-6 pb-6 bg-adu-background flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h2 className="text-[28px] font-semibold text-adu-text tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
              {format(new Date(appointment.startsAt), "EEE d MMM")} <ChevronDown className="w-5 h-5 text-adu-text" />
            </h2>
            <p className="text-adu-text text-body mt-1">
              {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • Doesn&apos;t repeat
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger className="px-4 py-2 rounded-full border border-white bg-transparent flex items-center justify-center text-adu-text text-body font-medium hover:bg-adu-surface-hover transition-colors gap-2">
                <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[appointment.status] || "bg-adu-surface0"}`} />
                {STATUS_LABELS[appointment.status] || "Booked"} <ChevronDown className="w-4 h-4" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1 bg-adu-background border-adu-border">
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <Button 
                    variant="ghost"
                    key={key}
                    onClick={() => {
                      onAction(`status:${key}`)
                      // Close by firing an escape key event which Radix Popover listens to
                      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px]"
                  >
                    <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[key] || "bg-adu-surface0"}`} />
                    {label}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>
            <Button 
              variant="ghost"
              onClick={onClose}
              className="w-12 border border-adu-border flex items-center justify-center hover:bg-adu-surface-hover transition-colors shrink-0"> <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar bg-adu-background">
        
        {/* Client Info */}
        <div className="mb-8">
          <h3 className="text-adu-text font-medium text-lg mb-4">Client</h3>
          {appointment.customer ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-adu-surface0 flex items-center justify-center shrink-0">
                <span className="text-adu-text text-xs font-medium">
                  {appointment.customer.fullName?.substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-subheading font-medium text-adu-text">{appointment.customer.fullName}</span>
                <span className="text-caption text-adu-text-secondary">{appointment.customer.phone || appointment.customer.email || "No contact info"}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-adu-surface border border-adu-border border-dashed flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 text-adu-text-muted" />
              </div>
              <div className="flex flex-col">
                <span className="text-subheading font-medium text-adu-text">Walk-in</span>
                <Button variant="ghost" className="text-caption text-adu-text-secondary hover:text-adu-text text-left transition-colors">Add client details</Button> </div> </div> )} </div> <h3 className=" font-medium text-lg mb-6">Services</h3> <div className="flex flex-col gap-3"> {services.length === 0 ? ( <div className="flex flex-col items-center justify-center py-8 text-center border border-adu-border border-dashed rounded-[16px] bg-adu-surface"> <div className="w-10 h-10 rounded-full bg-adu-surface flex items-center justify-center mb-3"> <Plus className="w-5 h-5 text-adu-text-muted" />
              </div>
              <span className="text-body font-medium text-adu-text mb-1">No services added</span>
              <span className="text-caption text-adu-text-secondary max-w-[200px]">Add a service to this appointment to proceed.</span>
            </div>
          ) : (
            services.map((svc: any, idx: number) => {
              const staffColor = appointment.primaryStaff?.bookingColor || "#8271FF"
              return (
                <div
                  key={idx}
                  className="flex flex-col py-3 px-4 bg-transparent text-left relative group hover:bg-adu-surface-hover transition-colors rounded-[8px]"
                  style={{ borderColor: staffColor }}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-subheading font-medium text-adu-text">{svc.service?.name || "Service"}</h4>
                    <CurrencyDisplay amount={svc.price} className="text-subheading text-adu-text" />
                  </div>
                  <p className="text-caption text-adu-text-secondary">
                    {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {appointment.primaryStaff?.fullName || "Staff"}
                  </p>
                </div>
              )
            })
          )}

          <Button 
            variant="ghost"
            onClick={onAddService}
            className="mt-4 w-fit flex items-center gap-2 border border-adu-border hover:bg-adu-surface-hover transition-colors ml-4 text-adu-text" > <Plus className="w-4 h-4" />
            <span className="text-caption font-medium">Add service</span>
          </Button>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-6 border-t border-adu-border bg-adu-background">
        <div className="flex justify-between items-center mb-1">
          <span className="text-body text-adu-text-secondary">Luxury Fee</span>
          <span className="text-body text-adu-text-secondary">₹0.00</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-body text-adu-text-secondary">Total</span>
          <CurrencyDisplay amount={grandTotal} className="text-body text-adu-text-secondary" />
        </div>
        <div 
          className="flex justify-between items-center mb-6 cursor-pointer group"
          onClick={onCheckout}
        >
          <span className="text-body1 font-semibold text-adu-text flex items-center gap-1 group-hover:text-white transition-colors">
            To pay <ChevronDown className="w-4 h-4 -rotate-90" />
          </span>
          <CurrencyDisplay amount={grandTotal} className="text-body1 font-semibold text-adu-text group-hover:text-white transition-colors" />
        </div>

        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger className="w-[48px] h-[48px] shrink-0 rounded-full border border-adu-border bg-adu-surface flex items-center justify-center text-adu-text hover:bg-adu-surface-hover transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </PopoverTrigger>
            <PopoverContent side="top" align="start" sideOffset={8} className="w-[280px] p-2 bg-adu-background border-adu-border rounded-[12px] shadow-2xl flex flex-col gap-0.5">
              <div className="px-3 py-2 mb-1">
                <span className="text-caption font-semibold text-adu-text">Quick actions</span>
              </div>
              
              <Button variant="ghost" onClick={() => onAction("note")} className="w-full flex items-center gap-3 px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                <FileText className="w-4 h-4 text-adu-text-secondary" /> Add a note
              </Button>
              <Button variant="ghost" onClick={() => onAction("form")} className="w-full flex items-center gap-3 px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                <ClipboardList className="w-4 h-4 text-adu-text-secondary" /> Add a form
              </Button>
              
              <div className="w-full h-px bg-adu-surface0 my-1" />
              
              <Button variant="ghost" onClick={() => onAction("activity")} className="w-full text-left px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                View appointment activity
              </Button>
              <Button variant="ghost" onClick={() => onAction("repeat")} className="w-full text-left px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                Set as repeating
              </Button>
              <Button variant="ghost" onClick={() => onAction("group")} className="w-full text-left px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                Add to group appointment
              </Button>
              <Button variant="ghost" onClick={() => onAction("rebook")} className="w-full text-left px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                Rebook
              </Button>
              
              <div className="w-full h-px bg-adu-surface0 my-1" />
              
              <Button variant="ghost" onClick={() => onAction("reschedule")} className="w-full text-left px-3 py-2.5 text-body text-adu-text hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                Reschedule
              </Button>
              <Button variant="ghost" onClick={() => onAction("no-show")} className="w-full text-left px-3 py-2.5 text-body text-[#FF4B4B] hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                No-show
              </Button>
              <Button variant="ghost" onClick={() => onAction("cancel")} className="w-full text-left px-3 py-2.5 text-body text-[#FF4B4B] hover:bg-adu-surface-hover rounded-[8px] transition-colors">
                Cancel
              </Button>
            </PopoverContent>
          </Popover>

          {appointment.status !== "completed" && (
            <Button 
              onClick={() => {
                if (appointment.status === "booked" || appointment.status === "confirmed") onAction("checkin")
                else if (appointment.status === "checked_in") onAction("start")
                else if (appointment.status === "in_service") onAction("complete")
              }}
              className="flex-1 h-12 rounded-full flex items-center justify-center text-[14px] font-semibold transition-colors bg-[#262626] text-white hover:bg-[#333333]"
            >
              {appointment.status === "booked" || appointment.status === "confirmed" ? "Check In" :
               appointment.status === "checked_in" ? "Start Service" :
               "Complete Service"}
            </Button>
          )}

          <Button 
            onClick={onCheckout}
            className="flex-1 h-12 rounded-full flex items-center justify-center text-[14px] font-semibold transition-colors bg-white text-black hover:bg-gray-200"
          >
            Checkout
          </Button>
        </div>
      </div>
    </div>
  )
}
