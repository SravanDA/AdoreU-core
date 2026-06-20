"use client"

// AdoreU — Book Appointment Sheet (UX Refined)
// Subtle step indicator, auto-assign staff, quick date chips, auto-focus.
// No sticky footer — keeps the flow visually light.

import { useState, useEffect, useRef } from "react"
import { format, addDays } from "date-fns"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { listCustomersAction, createCustomerAction, getCustomerContextAction } from "@/domains/customers/actions/customer.actions"
import { listServicesAction } from "@/domains/services/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction, validateAppointmentChangesAction } from "../actions/appointment.actions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked: () => void
  prefilledCustomerId?: string
  prefilledCustomerName?: string
  prefilledStaffId?: string
  prefilledTime?: Date
  prefilledServiceIds?: string[]
}

type Step = "customer" | "services" | "datetime" | "confirm"
const STEPS: Step[] = ["customer", "services", "datetime", "confirm"]

interface SelectedService {
  serviceId: string
  serviceName: string
  staffId: string
  staffName: string
  duration: number
  price: number
}

export function BookAppointmentSheet({ open, onOpenChange, onBooked, prefilledCustomerId, prefilledCustomerName, prefilledStaffId, prefilledTime, prefilledServiceIds }: Props) {
  const [step, setStep] = useState<Step>("customer")
  const [submitting, setSubmitting] = useState(false)
  const [bookError, setBookError] = useState("")
  const [validationState, setValidationState] = useState<{
    valid: boolean
    conflicts: any[]
    suggestedSlots: Date[]
    availableStaff: any[]
  } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // Data
  const [customers, setCustomers] = useState<{ id: string; fullName: string; phone: string; isVip: boolean }[]>([])
  const [services, setServices] = useState<{ id: string; name: string; durationMinutes: number; price: unknown; category: { name: string } | null }[]>([])
  const [staffMembers, setStaffMembers] = useState<{ id: string; fullName: string; role: string; staffServices?: any[] }[]>([])

  // Selections
  const [customerSearch, setCustomerSearch] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [selectedCustomerName, setSelectedCustomerName] = useState("")
  const [customerContext, setCustomerContext] = useState<any>(null)
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [selectedTime, setSelectedTime] = useState("10:00")

  // New customer
  const [showNewCustomer, setShowNewCustomer] = useState(false)
  const [newName, setNewName] = useState("")
  const [newPhone, setNewPhone] = useState("")
  const [customerError, setCustomerError] = useState("")

  useEffect(() => {
    if (open) {
      if (prefilledCustomerId && prefilledCustomerName) {
        setSelectedCustomerId(prefilledCustomerId)
        setSelectedCustomerName(prefilledCustomerName)
        setStep("services")
      } else {
        setStep("customer")
        setSelectedCustomerId(null)
        setSelectedCustomerName("")
        setCustomerContext(null)
      }
      setSelectedServices([])
      if (prefilledTime) {
        setSelectedDate(prefilledTime.toISOString().split("T")[0])
        setSelectedTime(format(prefilledTime, "HH:mm"))
      } else {
        setSelectedDate(new Date().toISOString().split("T")[0])
        setSelectedTime("10:00")
      }
      setShowNewCustomer(false)
      setCustomerSearch("")
      setNewName("")
      setNewPhone("")
      setCustomerError("")

      Promise.all([
        listCustomersAction({ pageSize: 100 }),
        listServicesAction({ isActive: true }),
        listTeamMembersAction({ status: "active" }),
      ]).then(([c, s, t]) => {
        let loadedServices: any[] = []
        let loadedStaff: any[] = []
        if (c.success) setCustomers((c.data as { customers: typeof customers }).customers)
        if (s.success) {
          loadedServices = (s.data as { services: typeof services }).services
          setServices(loadedServices)
        }
        if (t.success) {
          loadedStaff = (t.data as typeof staffMembers).filter((m: { role: string }) => m.role === "professional" || m.role === "owner")
          setStaffMembers(loadedStaff)
        }

        // Handle auto-advancing if prefilledServiceIds are provided
        if (prefilledCustomerId && prefilledServiceIds && prefilledServiceIds.length > 0) {
          const preSelected: SelectedService[] = []
          for (const sId of prefilledServiceIds) {
            const svc = loadedServices.find(srv => srv.id === sId)
            if (svc) {
               const defaultStaff = (prefilledStaffId && loadedStaff.find(m => m.id === prefilledStaffId))
                ? loadedStaff.find(m => m.id === prefilledStaffId)!
                : loadedStaff[0]
               if (defaultStaff) {
                 preSelected.push({
                   serviceId: svc.id,
                   serviceName: svc.name,
                   staffId: defaultStaff.id,
                   staffName: defaultStaff.fullName,
                   duration: svc.durationMinutes,
                   price: Number(svc.price)
                 })
               }
            }
          }
          if (preSelected.length > 0) {
            setSelectedServices(preSelected)
            setStep("datetime")
          }
        }
      })
      setTimeout(() => searchRef.current?.focus(), 200)
    }
  }, [open, prefilledCustomerId, prefilledCustomerName, prefilledTime, prefilledServiceIds, prefilledStaffId])

  useEffect(() => {
    if (selectedCustomerId) {
      getCustomerContextAction(selectedCustomerId).then(res => {
        if (res.success) setCustomerContext(res.data)
      })
    }
  }, [selectedCustomerId])

  const filteredCustomers = customers.filter(
    (c) =>
      c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
  )

  async function handleCreateCustomer() {
    if (!newName || !newPhone) return
    setCustomerError("")
    const result = await createCustomerAction({ fullName: newName, phone: newPhone, source: "walk_in" })
    if (result.success) {
      const customer = result.data as { id: string; fullName: string }
      setSelectedCustomerId(customer.id)
      setSelectedCustomerName(customer.fullName)
      setShowNewCustomer(false)
      setStep("services")
    } else {
      setCustomerError(result.error || "Failed to create customer")
    }
  }

  function handleServiceClick(svc: typeof services[0]) {
    const existing = selectedServices.findIndex((s) => s.serviceId === svc.id)
    if (existing >= 0) {
      setSelectedServices((prev) => prev.filter((_, i) => i !== existing))
    } else if (staffMembers.length > 0) {
      // Find staff who can perform this service
      const eligibleStaff = staffMembers.filter(m => 
        m.staffServices?.some((ss: any) => ss.serviceId === svc.id)
      )
      
      if (eligibleStaff.length === 0) {
        setBookError("Nobody on your team is currently qualified for this service.")
        return
      }
      setBookError("")

      // If customer has preferred staff, and they are eligible, use them
      const preferredId = customerContext?.preferredStaff?.id
      let defaultStaff = eligibleStaff[0]
      
      if (prefilledStaffId && eligibleStaff.find(m => m.id === prefilledStaffId)) {
        defaultStaff = eligibleStaff.find(m => m.id === prefilledStaffId)!
      } else if (preferredId && eligibleStaff.find(m => m.id === preferredId)) {
        defaultStaff = eligibleStaff.find(m => m.id === preferredId)!
      }

      setSelectedServices((prev) => [
        ...prev,
        {
          serviceId: svc.id,
          serviceName: svc.name,
          staffId: defaultStaff.id,
          staffName: defaultStaff.fullName,
          duration: svc.durationMinutes,
          price: Number(svc.price),
        },
      ])
    }
  }

  function changeStaff(serviceId: string, staffId: string, staffName: string) {
    setSelectedServices((prev) =>
      prev.map((s) => s.serviceId === serviceId ? { ...s, staffId, staffName } : s)
    )
  }

  async function handleBook(overrideConflict: boolean = false) {
    if (!selectedCustomerId || selectedServices.length === 0) return
    setSubmitting(true)
    setBookError("")
    const startsAt = new Date(`${selectedDate}T${selectedTime}:00`)
    
    if (!overrideConflict) {
      const endsAt = new Date(startsAt.getTime() + totalDuration * 60 * 1000)
      const valRes = await validateAppointmentChangesAction({
        startsAt,
        endsAt,
        primaryStaffId: selectedServices[0].staffId,
        services: selectedServices.map((s) => ({
          serviceId: s.serviceId,
          staffId: s.staffId,
        }))
      })

      if (valRes.success && !valRes.data.valid) {
        setValidationState(valRes.data)
        setSubmitting(false)
        return
      }
    }
    
    setValidationState(null)
    
    const result = await bookAppointmentAction({
      customerId: selectedCustomerId,
      primaryStaffId: selectedServices[0].staffId,
      startsAt,
      type: "scheduled",
      services: selectedServices.map((s) => ({
        serviceId: s.serviceId,
        staffId: s.staffId,
      })),
      overrideConflict
    })
    setSubmitting(false)
    if (result.success) { 
      onOpenChange(false)
      onBooked() 
    } else {
      setBookError(result.error || "Failed to book appointment")
    }
  }

  const totalDuration = selectedServices.reduce((sum, s) => {
    // Look up StaffService duration override
    const staff = staffMembers.find(m => m.id === s.staffId)
    const staffService = staff?.staffServices?.find((ss: any) => ss.serviceId === s.serviceId)
    const duration = staffService?.durationOverride ?? s.duration
    return sum + duration
  }, 0)
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0)
  const currentStepIdx = STEPS.indexOf(step)

  const today = new Date()
  const quickDates = [
    { label: "Today", value: format(today, "yyyy-MM-dd") },
    { label: "Tomorrow", value: format(addDays(today, 1), "yyyy-MM-dd") },
    { label: format(addDays(today, 2), "EEE"), value: format(addDays(today, 2), "yyyy-MM-dd") },
  ]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[480px] sm:max-w-[480px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col"
      >
        <SheetHeader className="px-8 pt-8 pb-2">
          <SheetTitle className="text-[1.3rem] font-semibold text-white tracking-tight">
            {step === "customer" && "Who's visiting?"}
            {step === "services" && "What are they here for?"}
            {step === "datetime" && "When?"}
            {step === "confirm" && "Confirm"}
          </SheetTitle>

          {/* Subtle step indicator — minimal dots */}
          <div className="flex items-center gap-1.5 mt-3">
            {STEPS.map((s, i) => (
              <button
                key={s}
                onClick={() => { if (i < currentStepIdx) setStep(s) }}
                className={`transition-all rounded-full ${ i === currentStepIdx ? "w-5 h-1.5 bg-adu-periwinkle" : i < currentStepIdx ? "w-1.5 h-1.5 bg-adu-periwinkle/50 cursor-pointer hover:bg-adu-periwinkle/80" : "w-1.5 h-1.5 bg-white/[0.08]" }`}
              />
            ))}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 pt-4">
          {/* Step 1: Customer */}
          {step === "customer" && (
            <div className="space-y-3">
              <Input
                ref={searchRef}
                placeholder="Find a guest…"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                className="bg-adu-surface border-0 text-white placeholder:text-adu-text-muted h-11 rounded-none"
                autoFocus
              />

              <div className="space-y-0.5 max-h-[400px] overflow-y-auto">
                {filteredCustomers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCustomerId(c.id)
                      setSelectedCustomerName(c.fullName)
                      setStep("services")
                    }}
                    className="w-full text-left px-4 py-3 rounded-none hover:bg-white/[0.04] transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-adu-surface flex items-center justify-center text-[11px] font-medium text-adu-text-secondary shrink-0">
                        {c.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-[14px] font-medium text-white">{c.fullName}</p>
                        <p className="text-[11px] text-adu-text-muted">{c.phone}</p>
                      </div>
                    </div>
                    {c.isVip && <span className="text-[9px] font-bold text-adu-rose uppercase tracking-wider">VIP</span>}
                  </button>
                ))}
              </div>

              {!showNewCustomer ? (
                <button
                  onClick={() => setShowNewCustomer(true)}
                  className="w-full text-left px-4 py-3 rounded-none border border-dashed border-white/[0.08] hover:border-adu-periwinkle/30 transition-colors text-[13px] text-adu-text-secondary hover:text-adu-periwinkle"
                >
                  + New Guest
                </button>
              ) : (
                <div className="space-y-3 p-4 bg-adu-surface rounded-none">
                  <div>
                    <Label className="text-[12px] text-adu-text-secondary mb-1">Name</Label>
                    <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Guest name" className="bg-adu-background border-0 h-10 text-white text-[14px] rounded-none" autoFocus />
                  </div>
                  <div>
                    <Label className="text-[12px] text-adu-text-secondary mb-1">Phone</Label>
                    <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+91 98765 43210" className="bg-adu-background border-0 h-10 text-white text-[14px] rounded-none" />
                  </div>
                  {customerError && (
                    <p className="text-[12px] text-adu-critical">{customerError}</p>
                  )}
                  <Button onClick={handleCreateCustomer} disabled={!newName || !newPhone} className="w-full bg-adu-periwinkle text-adu-text-inverse rounded-none h-10 text-[13px] font-semibold">
                    Add & Continue
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Services */}
          {step === "services" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13px] text-adu-text-secondary">
                  for <span className="text-white font-medium">{selectedCustomerName}</span>
                </p>
                <button onClick={() => setStep("customer")} className="text-adu-periwinkle text-[12px] hover:underline">Change Guest</button>
              </div>

              {/* Booking Intelligence Layer */}
              {customerContext && (
                <div className="bg-white/[0.02] border border-white/[0.04] p-4 rounded-none mb-6 space-y-4">
                  {customerContext.criticalMemories.length > 0 && (
                    <div className="bg-adu-critical/10 border border-adu-critical/20 p-3 rounded-none">
                      <p className="text-[11px] font-bold text-adu-critical uppercase tracking-widest mb-1 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-adu-critical adu-shimmer" />
                        Critical Notes
                      </p>
                      {customerContext.criticalMemories.map((m: any) => (
                        <p key={m.id} className="text-[13px] text-white">⚠ {m.content}</p>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Usually Books With</p>
                      <p className="text-[13px] text-white font-medium">{customerContext.preferredStaff?.name || "No preference"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest mb-1">Visit Rhythm</p>
                      {customerContext.visitRhythmDays ? (
                        <p className="text-[13px] text-white">Every {Math.round(customerContext.visitRhythmDays / 7)} weeks</p>
                      ) : (
                        <p className="text-[13px] text-white/60">New / Not enough data</p>
                      )}
                    </div>
                  </div>

                  {(customerContext.activeMemberships.length > 0 || customerContext.activePackages.length > 0) && (
                    <div className="pt-2 border-t border-white/[0.04]">
                      {customerContext.activeMemberships.map((m: any) => (
                        <p key={m.id} className="text-[12px] text-white/80">⭐ {m.plan?.name || "Membership"} <span className="text-adu-positive ml-1">Active</span></p>
                      ))}
                      {customerContext.activePackages.map((p: any) => (
                        <p key={p.id} className="text-[12px] text-white/80">🎁 {p.package.name} <span className="text-white/40 ml-1">Package</span></p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {bookError && (
                <div className="bg-adu-critical/10 text-adu-critical text-[13px] p-3 rounded-none border border-adu-critical/20">
                  {bookError}
                </div>
              )}

              <div className="space-y-2">
                {services.map((svc) => {
                  const selected = selectedServices.find((s) => s.serviceId === svc.id)
                  return (
                    <div
                      key={svc.id}
                      className={`rounded-none transition-all ${ selected ? "bg-adu-periwinkle/8 ring-1 ring-adu-periwinkle/15" : "bg-adu-surface hover:bg-adu-surface-hover" }`}
                    >
                      <div onClick={() => handleServiceClick(svc)} className="w-full text-left px-4 py-3.5 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[14px] font-medium text-white">{svc.name}</p>
                            <p className="text-[12px] text-adu-text-muted mt-0.5">
                              {svc.durationMinutes} min · ₹{Number(svc.price).toLocaleString("en-IN")}
                            </p>
                          </div>
                          {selected ? (
                            <button 
                              onClick={(e) => { e.stopPropagation(); setStep("datetime") }}
                              className="w-5 h-5 rounded-full bg-adu-periwinkle flex items-center justify-center text-[10px] text-white shrink-0 hover:scale-110 transition-transform shadow-sm"
                            >
                              ✓
                            </button>
                          ) : (
                            svc.category && <span className="text-[10px] text-adu-text-muted uppercase tracking-wider shrink-0">{svc.category.name}</span>
                          )}
                        </div>
                      </div>

                      {/* Staff override — collapsed, only when selected + multiple staff */}
                      {selected && staffMembers.length > 1 && (
                        <div className="flex items-center gap-2 px-4 pb-3">
                          <span className="text-[11px] text-adu-text-muted">with</span>
                          {(() => {
                            const eligible = staffMembers.filter(m => m.staffServices?.some((ss: any) => ss.serviceId === svc.id))
                            const displayStaff = eligible.length > 0 ? eligible : staffMembers;
                            
                            return displayStaff.map((staff) => (
                              <button
                                key={staff.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  changeStaff(svc.id, staff.id, staff.fullName)
                                }}
                                className={`px-2.5 py-1 rounded-none text-[11px] font-medium transition-colors ${ selected.staffId === staff.id ? "bg-adu-periwinkle/20 text-adu-periwinkle" : "text-adu-text-muted hover:text-white" }`}
                              >
                                {staff.fullName.split(" ")[0]}
                              </button>
                            ))
                          })()}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Inline summary (Next button moved to sticky footer) */}
              {selectedServices.length > 0 && (
                <div className="pt-4 pb-2">
                  <p className="text-[13px] text-adu-text-secondary">
                    {selectedServices.length} service{selectedServices.length > 1 ? "s" : ""} · {totalDuration} min · ₹{totalPrice.toLocaleString("en-IN")}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Date & Time */}
          {step === "datetime" && (
            <div className="space-y-6">
              <div>
                <Label className="text-[12px] text-adu-text-secondary mb-3 block">Date</Label>
                <div className="flex gap-2 mb-3">
                  {quickDates.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setSelectedDate(d.value)}
                      className={`px-4 py-2 rounded-none text-[12px] font-medium transition-all ${ selectedDate === d.value ? "bg-adu-periwinkle/15 text-adu-periwinkle ring-1 ring-adu-periwinkle/20" : "bg-adu-surface text-adu-text-secondary hover:text-white" }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-adu-surface border-0 h-10 text-white rounded-none text-[13px]" />
              </div>

              <div>
                <Label className="text-[12px] text-adu-text-secondary mb-3 block">Time</Label>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 24 }, (_, i) => {
                    const h = Math.floor(i / 2) + 8
                    const m = i % 2 === 0 ? "00" : "30"
                    if (h >= 21) return null
                    const time = `${h.toString().padStart(2, "0")}:${m}`
                    const label = `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? "PM" : "AM"}`
                    const active = selectedTime === time
                    return (
                      <button key={time} onClick={() => setSelectedTime(time)} className={`py-2.5 rounded-none text-[12px] font-medium transition-colors ${active ? "bg-adu-periwinkle/15 text-adu-periwinkle ring-1 ring-adu-periwinkle/20" : "bg-adu-surface text-adu-text-secondary hover:text-white"}`}>
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <Button onClick={() => setStep("confirm")} className="w-full bg-adu-periwinkle text-adu-text-inverse rounded-none h-11 text-[13px] font-semibold">
                Review
              </Button>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === "confirm" && (
            <div className="space-y-8">
              <div className="bg-adu-surface rounded-none p-6 space-y-5">
                <div>
                  <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-1">Guest</p>
                  <p className="text-[16px] font-medium text-white">{selectedCustomerName}</p>
                </div>
                <div>
                  <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-2">Services</p>
                  {selectedServices.map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-[14px] text-white">{s.serviceName}</p>
                        <p className="text-[12px] text-adu-text-muted">with {s.staffName} · {s.duration} min</p>
                      </div>
                      <p className="text-[14px] text-white">₹{s.price.toLocaleString("en-IN")}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/[0.06] pt-4 flex items-center justify-between">
                  <p className="text-[14px] text-adu-text-secondary">Total</p>
                  <p className="text-[18px] font-semibold text-white">₹{totalPrice.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-1">When</p>
                  <p className="text-[14px] text-white">
                    {new Date(`${selectedDate}T${selectedTime}`).toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}{" "}
                    at {new Date(`${selectedDate}T${selectedTime}`).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })}
                  </p>
                  <p className="text-[12px] text-adu-text-muted">{totalDuration} minutes total</p>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={() => setStep("datetime")} variant="outline" className="flex-1 rounded-none h-11 border-white/[0.08] text-adu-text-secondary">
                  Back
                </Button>
                <ActionButton onClick={() => handleBook()} disabled={submitting} className="flex-1 bg-adu-periwinkle text-adu-text-inverse rounded-none h-11 text-[13px] font-semibold">
                  Confirm Booking
                </ActionButton>
              </div>
              {validationState && (
                <div className="bg-adu-warning/10 border border-adu-warning/30 rounded-none p-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex gap-2">
                    <div className="w-5 h-5 rounded-full bg-adu-warning/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-adu-warning text-[10px] font-bold">!</span>
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold text-white">Schedule Conflict Detected</p>
                      <div className="space-y-1 mt-1">
                        {validationState.conflicts.map((c, i) => (
                          <p key={i} className="text-[12px] text-adu-warning">{c.message}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3 pt-2">
                    {validationState.suggestedSlots.length > 0 && (
                      <div>
                        <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-2">Option 1: Move to available slot</p>
                        <div className="flex flex-wrap gap-2">
                          {validationState.suggestedSlots.map((d, i) => {
                            const dObj = new Date(d)
                            return (
                              <button key={i} onClick={() => {
                                setSelectedDate(dObj.toISOString().split("T")[0])
                                setSelectedTime(`${dObj.getHours().toString().padStart(2, "0")}:${dObj.getMinutes().toString().padStart(2, "0")}`)
                                setValidationState(null)
                              }} className="bg-adu-background border border-white/10 hover:bg-white/5 text-[12px] text-white px-3 py-1.5 rounded-none transition-colors">
                                {format(dObj, "h:mm a")}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}
                    
                    {validationState.availableStaff.length > 0 && (
                      <div>
                        <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-2">Option 2: Assign different staff</p>
                        <div className="flex flex-wrap gap-2">
                          {validationState.availableStaff.map(s => (
                            <button key={s.id} onClick={() => {
                              // We just reassign the first service for now in the simple flow
                              changeStaff(selectedServices[0].serviceId, s.id, s.fullName)
                              setValidationState(null)
                            }} className="bg-adu-background border border-white/10 hover:bg-white/5 text-[12px] text-white px-3 py-1.5 rounded-none transition-colors">
                              {s.fullName}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 pt-2 border-t border-adu-warning/20">
                    <Button onClick={() => setValidationState(null)} className="flex-1 bg-transparent border border-white/10 hover:bg-white/5 text-white h-10 rounded-none text-[12px]">Cancel</Button>
                    <Button onClick={() => handleBook(true)} disabled={submitting} className="flex-1 bg-adu-critical/20 hover:bg-adu-critical/30 text-adu-critical border border-adu-critical/30 h-10 rounded-none text-[12px]">Force Override</Button>
                  </div>
                </div>
              )}
              {bookError && (
                <p className="text-[12px] text-adu-critical mt-3 text-center">{bookError}</p>
              )}
            </div>
          )}
        </div>

        {/* Back/Next footer — sticky for better UX on long lists */}
        {(step === "services" || step === "datetime") && (
          <div className="px-8 py-4 border-t border-white/[0.04] bg-adu-background flex items-center justify-between">
            <button
              onClick={() => setStep(step === "datetime" ? "services" : "customer")}
              className="text-[13px] text-adu-text-secondary hover:text-white transition-colors"
            >
              ← Back
            </button>
            {step === "services" && selectedServices.length > 0 && (
              <Button onClick={() => setStep("datetime")} className="bg-adu-periwinkle text-adu-text-inverse rounded-none h-9 px-5 text-[12px] font-semibold">
                Next ({selectedServices.length})
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
