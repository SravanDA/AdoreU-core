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
    no_show: "bg-white/50"
  }

  return (
    <div className="flex-1 bg-adu-background flex flex-col relative h-full">
      {/* Top Header */}
      <div className="p-6 pb-6 bg-adu-primary flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h2 className="text-[28px] font-semibold text-white tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
              {format(new Date(appointment.startsAt), "EEE d MMM")} <ChevronDown className="w-5 h-5 text-white" />
            </h2>
            <p className="text-white/80 text-body mt-1">
              {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • Doesn&apos;t repeat
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger className="px-4 py-2 rounded-full border border-white bg-transparent flex items-center justify-center text-white text-body font-medium hover:bg-white/10 transition-colors gap-2">
                <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[appointment.status] || "bg-white/20"}`} />
                {STATUS_LABELS[appointment.status] || "Booked"} <ChevronDown className="w-4 h-4" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1 bg-black border-white/10">
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <Button 
                    variant="ghost"
                    key={key}
                    onClick={() => {
                      onAction(`status:${key}`)
                      // Close by firing an escape key event which Radix Popover listens to
                      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-body text-white hover:bg-white/10 rounded-[8px]"
                  >
                    <span className={`w-2 h-2 rounded-full ${STATUS_COLORS[key] || "bg-white/20"}`} />
                    {label}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>
            <Button 
              variant="ghost"
              onClick={onClose}
              className="w-12 h-12 rounded-full border border-white/10 bg-white/[0.02] flex items-center justify-center hover:bg-white/[0.08] transition-colors shrink-0"> <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar bg-adu-background">
        
        {/* Client Info */}
        <div className="mb-8">
          <h3 className="text-white font-medium text-lg mb-4">Client</h3>
          {appointment.customer ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-medium">
                  {appointment.customer.fullName?.substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-subheading font-medium text-white">{appointment.customer.fullName}</span>
                <span className="text-caption text-white/50">{appointment.customer.phone || appointment.customer.email || "No contact info"}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 border-dashed flex items-center justify-center shrink-0">
                <Users className="w-4 h-4 text-white/40" />
              </div>
              <div className="flex flex-col">
                <span className="text-subheading font-medium text-white">Walk-in</span>
                <Button variant="ghost" className="text-caption text-white/50 hover:text-white text-left transition-colors">Add client details</Button> </div> </div> )} </div> <h3 className=" font-medium text-lg mb-6">Services</h3> <div className="flex flex-col gap-3"> {services.length === 0 ? ( <div className="flex flex-col items-center justify-center py-8 text-center border border-white/10 border-dashed rounded-[16px] bg-white/[0.02]"> <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3"> <Plus className="w-5 h-5 text-white/40" />
              </div>
              <span className="text-body font-medium text-white mb-1">No services added</span>
              <span className="text-caption text-white/50 max-w-[200px]">Add a service to this appointment to proceed.</span>
            </div>
          ) : (
            services.map((svc: any, idx: number) => {
              const staffColor = appointment.primaryStaff?.bookingColor || "#8271FF"
              return (
                <div
                  key={idx}
                  className="flex flex-col py-3 px-4 bg-transparent text-left relative group hover:bg-white/[0.02] transition-colors rounded-[8px]"
                  style={{ borderColor: staffColor }}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-subheading font-medium text-white">{svc.service?.name || "Service"}</h4>
                    <CurrencyDisplay amount={svc.price} className="text-subheading text-white" />
                  </div>
                  <p className="text-caption text-white/50">
                    {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {appointment.primaryStaff?.fullName || "Staff"}
                  </p>
                </div>
              )
            })
          )}

          <Button 
            variant="ghost"
            onClick={onAddService}
            className="mt-4 w-fit flex items-center gap-2 px-4 py-2 rounded-[20px] border border-white/20 hover:bg-white/[0.05] transition-colors ml-4 text-white" > <Plus className="w-4 h-4" />
            <span className="text-caption font-medium">Add service</span>
          </Button>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-6 border-t border-white/10 bg-black">
        <div className="flex justify-between items-center mb-1">
          <span className="text-body text-white/60">Luxury Fee</span>
          <span className="text-body text-white/60">₹0.00</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-body text-white/60">Total</span>
          <CurrencyDisplay amount={grandTotal} className="text-body text-white/60" />
        </div>
        <div className="flex justify-between items-center mb-6 cursor-pointer group">
          <span className="text-body1 font-semibold text-white flex items-center gap-1 group-hover:text-white/80">
            To pay <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
          </span>
          <CurrencyDisplay amount={grandTotal} className="text-body1 font-semibold text-white" />
        </div>

        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger className="w-[48px] h-[48px] shrink-0 rounded-full border border-white/20 bg-white/[0.02] flex items-center justify-center text-white hover:bg-white/[0.08] transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </PopoverTrigger>
            <PopoverContent side="top" align="start" sideOffset={8} className="w-[280px] p-2 bg-black border-white/10 rounded-[12px] shadow-2xl flex flex-col gap-0.5">
              <div className="px-3 py-2 mb-1">
                <span className="text-caption font-semibold text-white">Quick actions</span>
              </div>
              
              <Button variant="ghost" onClick={() => onAction("note")} className="w-full flex items-center gap-3 px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                <FileText className="w-4 h-4 text-white/50" /> Add a note
              </Button>
              <Button variant="ghost" onClick={() => onAction("form")} className="w-full flex items-center gap-3 px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                <ClipboardList className="w-4 h-4 text-white/50" /> Add a form
              </Button>
              
              <div className="w-full h-px bg-white/10 my-1" />
              
              <Button variant="ghost" onClick={() => onAction("activity")} className="w-full text-left px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                View appointment activity
              </Button>
              <Button variant="ghost" onClick={() => onAction("repeat")} className="w-full text-left px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                Set as repeating
              </Button>
              <Button variant="ghost" onClick={() => onAction("group")} className="w-full text-left px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                Add to group appointment
              </Button>
              <Button variant="ghost" onClick={() => onAction("rebook")} className="w-full text-left px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                Rebook
              </Button>
              
              <div className="w-full h-px bg-white/10 my-1" />
              
              <Button variant="ghost" onClick={() => onAction("reschedule")} className="w-full text-left px-3 py-2.5 text-body text-white hover:bg-white/5 rounded-[8px] transition-colors">
                Reschedule
              </Button>
              <Button variant="ghost" onClick={() => onAction("no-show")} className="w-full text-left px-3 py-2.5 text-body text-[#FF4B4B] hover:bg-white/5 rounded-[8px] transition-colors">
                No-show
              </Button>
              <Button variant="ghost" onClick={() => onAction("cancel")} className="w-full text-left px-3 py-2.5 text-body text-[#FF4B4B] hover:bg-white/5 rounded-[8px] transition-colors">
                Cancel
              </Button>
            </PopoverContent>
          </Popover>

          <Button 
            onClick={() => {
              if (appointment.status === "booked" || appointment.status === "confirmed") onAction("checkin")
              else if (appointment.status === "checked_in") onAction("start")
              else if (appointment.status === "in_service") onAction("complete")
              else onCheckout()
            }}
            className={cn(
              "flex-1 h-12 rounded-full flex items-center justify-center text-subheading font-semibold transition-colors",
              appointment.status === "completed" ? "bg-white text-black hover:bg-white/90" : "bg-white/[0.08] text-white hover:bg-white/[0.12]"
            )}
          >
            {appointment.status === "booked" || appointment.status === "confirmed" ? "Check In" :
             appointment.status === "checked_in" ? "Start Service" :
             appointment.status === "in_service" ? "Complete Service" :
             "Checkout"}
          </Button>
        </div>
      </div>
    </div>
  )
}
