"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Loader2, Plus, Trash2, Users } from "lucide-react"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookGroupAppointmentAction } from "../actions/appointment.actions"
import { ClientSelectionPanel, type ClientData } from "./booking/client-selection-panel"
import { ServiceSelectionPanel, type ServiceData, type SelectedService } from "./booking/service-selection-panel"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { addMinutes } from "date-fns"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked: () => void
}

export function BookGroupSheet({ open, onOpenChange, onBooked }: Props) {
  const [customers, setCustomers] = useState<ClientData[]>([])
  const [services, setServices] = useState<ServiceData[]>([])
  const [staffMembers, setStaffMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  // Group state
  const [groupName, setGroupName] = useState("")
  const [checkoutType, setCheckoutType] = useState<"split" | "combined">("split")
  const [baseStartTime, setBaseStartTime] = useState<Date>(new Date())

  // Guests
  const [guests, setGuests] = useState<Array<{
    id: string
    customer: ClientData | null
    services: SelectedService[]
  }>>([
    { id: "1", customer: null, services: [] }
  ])

  const [activeGuestId, setActiveGuestId] = useState<string>("1")

  useEffect(() => {
    if (open) {
      setLoading(true)
      Promise.all([
        listCustomersAction(),
        listServicesAction({ includeRelations: true }),
        listTeamMembersAction({ status: "active" })
      ]).then(([cRes, sRes, tRes]) => {
        if (cRes.success) setCustomers((cRes.data as { customers?: any[] }).customers || [])
        if (sRes.success) setServices(sRes.data as unknown as { id: string; name: string; price: number; durationMinutes: number }[])
        if (tRes.success) setStaffMembers(tRes.data as { id: string; fullName: string }[])
        setLoading(false)
      })
    }
  }, [open])

  const handleAddGuest = () => {
    const newId = Math.random().toString(36).substring(7)
    setGuests(prev => [...prev, { id: newId, customer: null, services: [] }])
    setActiveGuestId(newId)
  }

  const handleRemoveGuest = (id: string) => {
    setGuests(prev => prev.filter(g => g.id !== id))
    if (activeGuestId === id) {
      setActiveGuestId(guests[0]?.id || "")
    }
  }

  const updateActiveGuest = (updates: Partial<typeof guests[0]>) => {
    setGuests(prev => prev.map(g => g.id === activeGuestId ? { ...g, ...updates } : g))
  }

  const activeGuest = guests.find(g => g.id === activeGuestId)

  const handleBook = async () => {
    if (guests.length === 0) return toast.error("Add at least one guest")
    if (guests.some(g => g.services.length === 0)) return toast.error("All guests must have services selected")

    setSubmitting(true)
    
    const input = {
      name: groupName,
      checkoutType,
      primaryCustomerId: guests[0].customer?.id === "quick-sale" ? undefined : guests[0].customer?.id,
      appointments: guests.map(g => {
        const duration = g.services.reduce((acc, s) => acc + s.durationMinutes, 0)
        return {
          customerId: g.customer?.id === "quick-sale" ? undefined : g.customer?.id,
          primaryStaffId: g.services[0].staffId,
          startsAt: baseStartTime,
          type: "scheduled" as const,
          services: g.services.map(s => ({
            serviceId: s.serviceId,
            staffId: s.staffId,
            durationMinutes: s.durationMinutes,
            price: s.price
          }))
        }
      })
    }

    const result = await bookGroupAppointmentAction(input)
    setSubmitting(false)

    if (result.success) {
      toast.success("Group booking created!")
      onBooked()
      onOpenChange(false)
    } else {
      toast.error(result.error || "Failed to create group booking")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full"
      >
        {loading ? (
          <div className="w-[800px] h-full flex flex-col items-center justify-center bg-adu-background border-l border-transparent bg-clip-padding will-change-transform">
            <Loader2 className="w-6 h-6 animate-spin text-adu-text-secondary" />
          </div>
        ) : (
          <div className="flex h-full w-[1000px] bg-adu-background border-l border-transparent bg-clip-padding will-change-transform shadow-sm">
            {/* Group Configuration Panel */}
            <div className="w-[300px] border-r border-adu-border p-6 flex flex-col h-full overflow-y-auto">
              <div className="flex items-center gap-2 mb-6">
                <Users className="w-5 h-5 text-adu-primary" />
                <h2 className="text-h6 text-adu-text">Group Booking</h2>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="space-y-2">
                  <label className="text-caption1 text-adu-text-secondary">Group Name (Optional)</label>
                  <Input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Bridal Party" />
                </div>
                <div className="space-y-2">
                  <label className="text-caption1 text-adu-text-secondary">Checkout Preference</label>
                  <Select value={checkoutType} onValueChange={v => setCheckoutType(v as "split" | "combined")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="split">Split (Individual)</SelectItem>
                      <SelectItem value="combined">Combined (Single payer)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-caption1 text-adu-text-secondary">Start Time</label>
                  <Input 
                    type="datetime-local" 
                    value={baseStartTime.toISOString().slice(0, 16)} 
                    onChange={e => setBaseStartTime(new Date(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-4 flex-1">
                <h3 className="text-subtitle2 font-medium text-adu-text">Guests ({guests.length})</h3>
                <div className="space-y-2">
                  {guests.map((g, idx) => (
                    <div 
                      key={g.id} 
                      onClick={() => setActiveGuestId(g.id)}
                      className={`p-3 rounded-md border cursor-pointer transition-colors ${
                        activeGuestId === g.id 
                          ? "border-adu-primary bg-adu-primary/5" 
                          : "border-adu-border hover:border-adu-primary/50"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-adu-text text-body">
                            {g.customer ? g.customer.fullName : `Guest ${idx + 1}`}
                          </div>
                          <div className="text-caption1 text-adu-text-secondary mt-1">
                            {g.services.length} services selected
                          </div>
                        </div>
                        {guests.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 text-adu-critical hover:text-adu-critical hover:bg-adu-critical/10"
                            onClick={(e) => { e.stopPropagation(); handleRemoveGuest(g.id); }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <Button variant="outline" className="w-full gap-2 mt-4" onClick={handleAddGuest}>
                  <Plus className="w-4 h-4" />
                  Add Guest
                </Button>
              </div>

              <div className="pt-6 mt-6 border-t border-adu-border">
                <Button 
                  className="w-full" 
                  onClick={handleBook} 
                  disabled={submitting || guests.some(g => g.services.length === 0)}
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Book {guests.length} Guests
                </Button>
              </div>
            </div>

            {/* Active Guest Configuration */}
            {activeGuest && (
              <>
                <ClientSelectionPanel 
                  customers={customers}
                  selectedCustomer={activeGuest.customer}
                  onSelectCustomer={(c) => updateActiveGuest({ customer: c })}
                />
                
                <ServiceSelectionPanel 
                  services={services}
                  selectedServices={activeGuest.services}
                  selectedCustomer={activeGuest.customer}
                  baseStartTime={baseStartTime}
                  onAddService={(svc) => {
                    const defaultStaff = staffMembers[0]
                    let startTime = new Date(baseStartTime)
                    if (activeGuest.services.length > 0) {
                      const lastSvc = activeGuest.services[activeGuest.services.length - 1]
                      startTime = addMinutes(lastSvc.startTime, lastSvc.durationMinutes)
                    }
                    const newSvc: SelectedService = {
                      id: Math.random().toString(36).substring(7),
                      serviceId: svc.id,
                      serviceName: svc.name,
                      staffId: defaultStaff?.id || "",
                      staffName: defaultStaff?.fullName || "Any Team Member",
                      durationMinutes: svc.durationMinutes + (svc.extraTimeMinutes || 0),
                      price: svc.price,
                      depositRequired: svc.depositRequired,
                      depositAmount: svc.depositAmount,
                      startTime
                    }
                    updateActiveGuest({ services: [...activeGuest.services, newSvc] })
                  }}
                  onRemoveService={(id) => updateActiveGuest({ services: activeGuest.services.filter(s => s.id !== id) })}
                  onUpdateService={(id, updates) => {
                    updateActiveGuest({ 
                      services: activeGuest.services.map(s => s.id === id ? { ...s, ...updates } : s) 
                    })
                  }}
                  staffMembers={staffMembers}
                  onClose={() => onOpenChange(false)}
                  onSave={() => {}} // We handle saving in the group panel
                  onCheckout={() => {}} // Not used here, handled in group panel if needed
                  submitting={submitting}
                  hideActions={true} // New prop to hide save buttons inside the panel
                />
              </>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
