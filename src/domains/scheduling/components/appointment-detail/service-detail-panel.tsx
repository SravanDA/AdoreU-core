"use client"

import { Button } from "@/components/ui/button"
import { ChevronDown, MoreHorizontal, Plus, X, CalendarCheck, ThumbsUp, MapPin, Play, EyeOff, CalendarX2, Check, User } from "lucide-react"
import { format } from "date-fns"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { usePermissions, RequirePermission } from "@/lib/permissions"
import { useState } from "react"
import { toast } from "sonner"

interface Props {
  appointment: any
  resource?: any
  resources?: any[]
  selectedResourceId?: string | null
  onSelectResource?: (id: string | null) => void
  onClose: () => void
  onCheckout: () => void
  onAction: (action: string) => void
  onAddService?: () => void
  isReceiptMode?: boolean
}

export function ServiceDetailPanel({ appointment, onClose, onCheckout, onAction, onAddService, isReceiptMode }: Props) {
  const { hasPermission } = usePermissions()
  const isReadOnly = hasPermission("appointments:appointment_visibility.read_only_appointments")

  if (!appointment) return null
  const services = appointment.appointmentServices || []
  const grandTotal = services.reduce((sum: number, s: any) => sum + Number(s.price), 0)
  
  if (isReceiptMode) {
    return (
      <div className="flex-1 bg-[#1A1A1A] flex flex-col relative h-full text-white">
        <div className="p-4 flex justify-between items-center border-b border-adu-border">
          <div className="flex items-center gap-2">
            <span className="bg-[#173024] text-[#4ADE80] px-3 py-1.5 rounded-[8px] text-sm font-semibold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Completed
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button className="rounded-full bg-white text-black hover:bg-gray-200 font-semibold px-6 h-10" onClick={() => onAction("rebook")}>
              Rebook
            </Button>
            <Button variant="outline" size="icon" className="rounded-full border-gray-700 bg-transparent hover:bg-white/10 w-10 h-10" onClick={onClose}>
              <X className="w-4 h-4 text-white" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
          <h2 className="text-3xl font-bold mb-1">Sale</h2>
          <p className="text-gray-400 mb-8">{format(new Date(appointment.startsAt), "EEE, MMM d, yyyy")} • {appointment.primaryStaff?.fullName || "Staff"}</p>
          
          <div className="bg-[#242424] rounded-xl p-4 flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-[#8A2BE2] flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">{appointment.customer?.fullName || "Walk-In"}</h3>
            </div>
          </div>
          
          <div className="bg-[#242424] rounded-xl overflow-hidden border border-gray-800">
            <div className="p-4 border-b border-gray-800">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-semibold">Sale #1</h3>
                <span className="text-gray-400 text-sm">{format(new Date(appointment.startsAt), "d MMM, h:mma")}</span>
              </div>
            </div>
            
            <div className="p-4 flex flex-col gap-4 border-b border-gray-800">
              {services.map((svc: any, idx: number) => (
                <div key={idx} className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{svc.service?.name || "Service"}</h4>
                    <p className="text-gray-400 text-sm">
                      {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {svc.staff?.[0]?.staff?.fullName || appointment.primaryStaff?.fullName || "Staff"}
                    </p>
                  </div>
                  <CurrencyDisplay amount={svc.price} className="font-medium" />
                </div>
              ))}
            </div>
            
            <div className="p-4 border-b border-gray-800 flex flex-col gap-2">
              <div className="flex justify-between items-center text-gray-400">
                <span>Subtotal</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
              <div className="flex justify-between items-center font-bold text-lg mt-2">
                <span>Total</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
            </div>
            
            <div className="p-4">
              <div className="flex justify-between items-center font-medium">
                <span className="flex items-center gap-2">Payment</span>
                <CurrencyDisplay amount={grandTotal} />
              </div>
              <p className="text-gray-400 text-sm mt-1">{format(new Date(), "EEE d MMM yyyy 'at' h:mma")}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const STATUS_OPTIONS = [
    { key: "booked", label: "Booked", icon: CalendarCheck, color: "text-white" },
    { key: "confirmed", label: "Confirmed", icon: ThumbsUp, color: "text-white" },
    { key: "checked_in", label: "Arrived", icon: MapPin, color: "text-white" },
    { key: "in_service", label: "Started", icon: Play, color: "text-white" },
    { key: "no_show", label: "No-show", icon: EyeOff, color: "text-[#FF4B4B]" },
    { key: "cancelled", label: "Cancel", icon: CalendarX2, color: "text-[#FF4B4B]" },
  ]
  const currentStatus = STATUS_OPTIONS.find(s => s.key === appointment.status) || STATUS_OPTIONS[0]

  return (
    <div className="flex-1 bg-[#1A1A1A] flex flex-col relative h-full text-white">
      {/* Top Header */}
      <div className="p-6 pb-6 bg-[#3D82F5] flex flex-col gap-4 text-white">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h2 className="text-[32px] font-bold tracking-tight flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity leading-none">
              {format(new Date(appointment.startsAt), "EEE d MMM")} <ChevronDown className="w-6 h-6" />
            </h2>
            <p className="text-white/90 text-[15px] mt-2 font-medium">
              {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • Doesn't repeat
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Popover>
              <PopoverTrigger className="px-4 py-2 rounded-full border border-white/20 bg-transparent hover:bg-white/10 flex items-center justify-center text-white text-sm font-semibold transition-all gap-2 h-9">
                {currentStatus.label} <ChevronDown className="w-4 h-4 opacity-70" />
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-2 bg-[#262626] border-gray-700 text-white rounded-xl shadow-xl flex flex-col gap-1">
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
                      className={`w-full justify-start flex items-center gap-3 px-3 py-2 text-[15px] hover:bg-[#333333] ${opt.color} transition-colors`}
                    >
                      <Icon className="w-5 h-5 opacity-70" />
                      {opt.label}
                      {opt.key === appointment.status && <Check className="w-4 h-4 ml-auto text-white" />}
                    </Button>
                  )
                })}
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
        <h3 className="text-white font-semibold text-lg mb-6">Services</h3> 
        <div className="flex flex-col gap-4"> 
          {services.length === 0 ? ( 
            <div className="flex flex-col items-center justify-center py-8 text-center border border-gray-800 border-dashed rounded-[16px] bg-[#242424]"> 
              <span className="text-body font-medium mb-1">No services added</span>
            </div>
          ) : (
            services.map((svc: any, idx: number) => {
              const serviceStaff = svc.staff?.[0]?.staff || appointment.primaryStaff
              return (
                <div
                  key={idx}
                  className="flex flex-col text-left relative group pl-4 border-l-2 border-[#54C1E9]"
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-lg font-medium">{svc.service?.name || "Service"}</h4>
                    <CurrencyDisplay amount={svc.price} className="text-lg" />
                  </div>
                  <p className="text-gray-400 text-[15px]">
                    {format(new Date(appointment.startsAt), "h:mma").toLowerCase()} • {svc.durationMinutes >= 60 ? `${Math.floor(svc.durationMinutes / 60)}h ${svc.durationMinutes % 60 ? svc.durationMinutes % 60 + 'min' : ''}` : `${svc.durationMinutes}min`} • {serviceStaff?.fullName || "Staff"}
                  </p>
                  
                  {/* Warning banner if needed, hidden for demo unless data matches */}
                </div>
              )
            })
          )}

          {!isReadOnly && (
            <Button 
              variant="outline"
              onClick={onAddService}
              className="mt-2 w-[140px] rounded-full flex items-center gap-2 border-gray-700 bg-transparent hover:bg-white/10 transition-colors text-white" 
            > 
              <Plus className="w-4 h-4" />
              Add service
            </Button>
          )}
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-6 border-t border-gray-800 bg-[#1A1A1A]">
        <div className="flex justify-between items-center mb-1">
          <span className="text-gray-400">Total</span>
          <CurrencyDisplay amount={grandTotal} className="text-gray-400" />
        </div>
        <div 
          className="flex justify-between items-center mb-6 cursor-pointer"
          onClick={onCheckout}
        >
          <span className="text-xl font-bold flex items-center gap-2">
            To pay <ChevronDown className="w-5 h-5 -rotate-90 opacity-50" />
          </span>
          <CurrencyDisplay amount={grandTotal} className="text-xl font-bold" />
        </div>

        <div className="flex items-center gap-4">
          <Popover>
            <PopoverTrigger className="w-12 h-12 shrink-0 rounded-full border border-gray-700 bg-transparent flex items-center justify-center text-white hover:bg-white/10 transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </PopoverTrigger>
            <PopoverContent side="top" align="start" className="w-[200px] p-2 bg-[#262626] border-gray-700 text-white rounded-xl shadow-xl flex flex-col gap-1">
              <Button variant="ghost" onClick={() => onAction("rebook")} className="w-full justify-start px-3 py-2 text-[15px] hover:bg-[#333333]">Rebook</Button>
              <Button variant="ghost" onClick={() => onAction("reschedule")} className="w-full justify-start px-3 py-2 text-[15px] hover:bg-[#333333]">Reschedule</Button>
            </PopoverContent>
          </Popover>

          <RequirePermission code="billing:billing_controls.bill_edit" fallback={
            <Button disabled className="flex-1 h-12 rounded-full text-[16px] font-bold bg-white/50 text-black">
              Checkout (No Access)
            </Button>
          }>
            <Button 
              onClick={onCheckout}
              className="flex-1 h-12 rounded-full text-[16px] font-bold bg-white text-black hover:bg-gray-200 transition-colors"
            >
              Checkout
            </Button>
          </RequirePermission>
        </div>
      </div>
    </div>
  )
}
