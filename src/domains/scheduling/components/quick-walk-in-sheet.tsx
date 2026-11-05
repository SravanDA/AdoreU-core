"use client"

// AdoreU — Express Walk-In Floor Dispatcher
// Minimalist, 2-click instant chair allocation for salon walk-ins. Designed for < 10s desk execution.

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listCustomersAction, createCustomerAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction, checkInAppointmentAction } from "../actions/appointment.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Zap, User, Clock, Scissors, UserCheck, Sparkles, Phone, Check, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

import { useCatalog } from "@/lib/catalog-context"

interface ExpressWalkInProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  initialStaff?: any[]
}

export function QuickWalkInSheet({ open, onOpenChange, onSuccess, initialStaff }: ExpressWalkInProps) {
  const catalog = useCatalog()
  const [customers, setCustomers] = useState<{ id: string; fullName: string; phone: string }[]>([])
  const [services, setServices] = useState<{ id: string; name: string; durationMinutes: number; price: any; category?: string }[]>([])
  const [staff, setStaff] = useState<{ id: string; fullName: string; roleLegacy: string; avatarUrl?: string }[]>(initialStaff || [])

  const [customerSearch, setCustomerSearch] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [guestName, setGuestName] = useState("")
  const [guestPhone, setGuestPhone] = useState("")
  const [selectedServiceId, setSelectedServiceId] = useState<string>("")
  const [selectedStaffId, setSelectedStaffId] = useState<string>(initialStaff?.[0]?.id || "")
  const [submitting, setSubmitting] = useState(false)
  const [immediateSeat, setImmediateSeat] = useState(true)

  const filteredCustomers = customers.filter(c => 
    c.fullName?.toLowerCase().includes(customerSearch.toLowerCase()) || 
    c.phone?.includes(customerSearch)
  )

  // Sync with reactive catalog updates
  useEffect(() => {
    if (catalog?.services && catalog.services.length > 0) {
      setServices(catalog.services)
      setSelectedServiceId(prev => prev || catalog.services[0].id)
    }
  }, [catalog?.services])

  useEffect(() => {
    if (catalog?.staff && catalog.staff.length > 0) {
      setStaff(catalog.staff)
      setSelectedStaffId(prev => prev || catalog.staff[0].id)
    }
  }, [catalog?.staff])

  useEffect(() => {
    if (catalog?.customers && catalog.customers.length > 0) {
      setCustomers(catalog.customers)
    }
  }, [catalog?.customers])

  // Direct fetch fallback on component mount
  useEffect(() => {
    listServicesAction({ pageSize: 50 }).then(res => { 
      if (res.success && res.data) {
        const rd = res.data as any
        const svcs = rd.services || (Array.isArray(rd) ? rd : rd.items || [])
        if (Array.isArray(svcs) && svcs.length > 0) {
          setServices(svcs)
          setSelectedServiceId(prev => prev || svcs[0].id)
        }
      } 
    })

    if (!initialStaff || initialStaff.length === 0) {
      listTeamMembersAction({ status: "active" }).then(res => { 
        if (res.success && res.data) {
          const rd = res.data as any
          const members = Array.isArray(rd) ? rd : (rd.members || rd.staff || [])
          if (Array.isArray(members) && members.length > 0) {
            setStaff(members)
            setSelectedStaffId(prev => prev || members[0].id)
          }
        } 
      })
    }
  }, [initialStaff])

  useEffect(() => {
    if (!open) {
      setCustomerSearch("")
      setSelectedCustomerId(null)
      setGuestName("")
      setGuestPhone("")
      setSubmitting(false)
      return
    }

    // Refresh customers list when opened
    listCustomersAction({}).then(res => { 
      if (res.success && res.data) {
        const rd = res.data as any
        const data = Array.isArray(rd) ? rd : (rd.customers || rd.items || [])
        setCustomers(Array.isArray(data) ? data : [])
      } 
    })
  }, [open])

  const selectedService = services.find(s => s.id === selectedServiceId)
  const selectedStylist = staff.find(s => s.id === selectedStaffId)

  async function handleDispatch(seatNow: boolean) {
    setSubmitting(true)
    try {
      let finalCustomerId = selectedCustomerId

      // If guest not selected, create guest or default to walk-in guest
      if (!finalCustomerId) {
        const nameToUse = guestName.trim() || "Walk-In Guest"
        const phoneToUse = guestPhone.trim() || `+91 99999${Math.floor(10000 + Math.random() * 90000)}`
        
        const createRes = await createCustomerAction({ 
          fullName: nameToUse, 
          phone: phoneToUse, 
          email: "" 
        })
        
        if (createRes.success && createRes.data) {
          finalCustomerId = createRes.data.id
        } else {
          toast.error("Could not register guest details")
          setSubmitting(false)
          return
        }
      }

      const now = new Date()
      const duration = selectedService?.durationMinutes || 30
      const price = Number(selectedService?.price || 0)

      const bookRes = await bookAppointmentAction({
        customerId: finalCustomerId,
        startsAt: now,
        type: "walk_in",
        primaryStaffId: selectedStaffId,
        services: [{
          serviceId: selectedServiceId,
          durationMinutes: duration,
          price: price,
          staffId: selectedStaffId,
          sortOrder: 0
        }]
      })

      if (!bookRes.success || !bookRes.data) {
        toast.error("Failed to dispatch walk-in")
        setSubmitting(false)
        return
      }

      // If seatNow is true, check them in immediately
      if (seatNow && bookRes.data.id) {
        await checkInAppointmentAction(bookRes.data.id)
        toast.success(`⚡ Walk-in seated with ${selectedStylist?.fullName || "stylist"}!`)
      } else {
        toast.success("Walk-in appointment placed on schedule")
      }

      onOpenChange(false)
      if (onSuccess) onSuccess()
    } catch (err: any) {
      toast.error(err.message || "Failed to dispatch walk-in")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-[460px] flex flex-col p-0 bg-adu-background border-adu-border text-adu-text">
        <SheetHeader className="px-6 py-5 border-b border-adu-border bg-adu-surface/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-4 h-4 fill-amber-400" />
            </div>
            <div>
              <SheetTitle className="text-subtitle1 font-semibold text-adu-text tracking-tight">
                Express Walk-In Dispatcher
              </SheetTitle>
              <p className="text-caption2 text-adu-text-muted">Instant 2-click chair allocation for waiting clients</p>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Quick Service Chips */}
          <div className="space-y-2">
            <Label className="text-caption font-medium text-adu-text flex items-center justify-between">
              <span>Popular Express Services</span>
              <span className="text-micro text-adu-text-muted">1-Tap Select</span>
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {services.slice(0, 6).map((svc) => {
                const isSelected = selectedServiceId === svc.id
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedServiceId(svc.id)}
                    className={cn(
                      "p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between",
                      isSelected
                        ? "border-adu-accent bg-adu-accent/10 text-adu-text shadow-sm"
                        : "border-adu-border bg-adu-surface hover:bg-adu-surface-hover text-adu-text-secondary"
                    )}
                  >
                    <div className="font-medium text-caption truncate">{svc.name}</div>
                    <div className="flex items-center justify-between text-micro text-adu-text-muted mt-1">
                      <span>{svc.durationMinutes} min</span>
                      <CurrencyDisplay amount={Number(svc.price || 0)} className="font-semibold text-adu-text" />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stylist & Chair Selector */}
          <div className="space-y-2">
            <Label className="text-caption font-medium text-adu-text">Available Stylist / Chair</Label>
            <Select value={selectedStaffId} onValueChange={(v) => v && setSelectedStaffId(v)}>
              <SelectTrigger className="bg-adu-surface border-adu-border h-11 text-adu-text rounded-xl text-caption">
                <SelectValue placeholder="Select available stylist">
                  {selectedStylist ? (
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{selectedStylist.fullName}</span>
                      <span className="text-adu-text-muted text-micro">({selectedStylist.roleLegacy || "Stylist"})</span>
                    </div>
                  ) : "Select available stylist"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="bg-adu-background border-adu-border rounded-xl">
                {staff.map((s) => (
                  <SelectItem key={s.id} value={s.id} className="text-caption cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{s.fullName}</span>
                      <span className="text-adu-text-muted text-micro">({s.roleLegacy || "Stylist"})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Guest Identification */}
          <div className="space-y-2">
            <Label className="text-caption font-medium text-adu-text">Guest Information</Label>
            {!selectedCustomerId ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Guest Name (or leave blank)"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="bg-adu-surface border-adu-border h-10 text-adu-text rounded-xl text-caption"
                  />
                  <Input
                    placeholder="Phone (optional)"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="bg-adu-surface border-adu-border h-10 text-adu-text rounded-xl text-caption"
                  />
                </div>
                
                {/* Search existing */}
                <div className="relative">
                  <Input
                    placeholder="Or search existing clients..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="bg-adu-surface border-adu-border h-9 text-adu-text rounded-xl text-micro pl-8"
                  />
                  <User className="w-3.5 h-3.5 text-adu-text-muted absolute left-2.5 top-3" />
                </div>

                {customerSearch && filteredCustomers.length > 0 && (
                  <div className="bg-adu-surface rounded-xl p-1 border border-adu-border max-h-36 overflow-y-auto">
                    {filteredCustomers.slice(0, 4).map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(c.fullName) }}
                        className="w-full text-left px-3 py-2 text-caption text-adu-text hover:bg-adu-surface-hover rounded-lg transition-colors flex items-center justify-between"
                      >
                        <span className="font-medium">{c.fullName}</span>
                        <span className="text-adu-text-muted text-micro">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between bg-adu-surface px-4 py-2.5 rounded-xl border border-adu-accent/30">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-caption font-medium text-adu-text">{customerSearch}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => { setSelectedCustomerId(null); setCustomerSearch("") }} 
                  className="h-7 text-micro text-adu-text-muted hover:text-adu-text"
                >
                  Change
                </Button>
              </div>
            )}
          </div>

          {/* Allocation Preview Card */}
          {selectedService && selectedStylist && (
            <div className="p-3.5 rounded-xl bg-adu-surface border border-adu-border/60 flex items-center justify-between text-caption">
              <div>
                <div className="text-micro text-adu-text-muted uppercase tracking-wider font-semibold">Immediate Seat</div>
                <div className="font-semibold text-adu-text mt-0.5">{selectedService.name}</div>
                <div className="text-micro text-adu-text-muted">with {selectedStylist.fullName} ({selectedService.durationMinutes} mins)</div>
              </div>
              <CurrencyDisplay amount={Number(selectedService.price || 0)} className="text-subtitle1 font-bold text-adu-text" />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-adu-border bg-adu-surface/20 flex gap-3">
          <Button
            type="button"
            onClick={() => handleDispatch(true)}
            disabled={submitting || !selectedServiceId || !selectedStaffId}
            className="flex-1 bg-adu-accent text-white hover:opacity-90 font-medium text-caption h-11 rounded-xl cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
            <span>{submitting ? "Seating..." : "Seat in Chair Now"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleDispatch(false)}
            disabled={submitting || !selectedServiceId || !selectedStaffId}
            className="border-adu-border text-adu-text hover:bg-adu-surface-hover text-caption h-11 rounded-xl px-4"
          >
            Book Only
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
