"use client"

// AdoreU — Quick Walk-In Sheet
// Minimalist, single-screen walk-in creation. Designed for under 20s completion.

import { useState, useEffect } from "react"
import { format } from "date-fns"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listCustomersAction, createCustomerAction } from "@/domains/customers/actions/customer.actions"
import { listServicesAction } from "@/domains/services/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction } from "../actions/appointment.actions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onWalkInAdded: () => void
}

export function QuickWalkInSheet({ open, onOpenChange, onWalkInAdded }: Props) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const [customers, setCustomers] = useState<{ id: string; fullName: string; phone: string }[]>([])
  const [services, setServices] = useState<{ id: string; name: string; durationMinutes: number; price: unknown }[]>([])
  const [staff, setStaff] = useState<{ id: string; fullName: string; role: string }[]>([])

  const [customerSearch, setCustomerSearch] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  
  // Quick inline create if customer not found
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerPhone, setNewCustomerPhone] = useState("")

  const [selectedServiceId, setSelectedServiceId] = useState<string>("")
  const [selectedStaffId, setSelectedStaffId] = useState<string>("")

  // Always defaults to now for walk-ins
  const [timeStr, setTimeStr] = useState(format(new Date(), "HH:mm"))

  useEffect(() => {
    if (open) {
      setSubmitting(false)
      setError("")
      setCustomerSearch("")
      setSelectedCustomerId(null)
      setSelectedServiceId("")
      setSelectedStaffId("")
      setNewCustomerName("")
      setNewCustomerPhone("")
      setTimeStr(format(new Date(), "HH:mm"))

      Promise.all([
        listCustomersAction({ pageSize: 100 }),
        listServicesAction({ isActive: true }),
        listTeamMembersAction({ status: "active" }),
      ]).then(([c, s, t]) => {
        if (c.success) setCustomers((c.data as { customers: typeof customers }).customers)
        if (s.success) setServices((s.data as { services: typeof services }).services)
        if (t.success) setStaff((t.data as typeof staff).filter(m => m.role === "professional" || m.role === "owner"))
      })
    }
  }, [open])

  const filteredCustomers = customers.filter(
    (c) => c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone.includes(customerSearch)
  ).slice(0, 3)

  async function handleSubmit() {
    if (!selectedServiceId || !selectedStaffId) return
    
    setSubmitting(true)
    setError("")

    let customerIdToUse = selectedCustomerId

    // Create customer if needed
    if (!customerIdToUse && newCustomerName) {
      const res = await createCustomerAction({ fullName: newCustomerName, phone: newCustomerPhone, source: "walk_in" })
      if (res.success) {
        customerIdToUse = (res.data as { id: string }).id
      } else {
        setError("Failed to create new customer")
        setSubmitting(false)
        return
      }
    }

    if (!customerIdToUse) {
      setError("Please select or enter a customer")
      setSubmitting(false)
      return
    }

    const today = format(new Date(), "yyyy-MM-dd")
    const startsAt = new Date(`${today}T${timeStr}:00`)

    const result = await bookAppointmentAction({
      customerId: customerIdToUse,
      primaryStaffId: selectedStaffId,
      startsAt,
      type: "walk_in",
      services: [{ serviceId: selectedServiceId, staffId: selectedStaffId }]
    })

    if (result.success) {
      onOpenChange(false)
      onWalkInAdded()
    } else {
      setError(result.error || "Failed to add walk-in")
    }
    setSubmitting(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[480px] sm:max-w-[480px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4">
          <SheetTitle className="text-[1.3rem] font-semibold text-white tracking-tight">Quick Walk-In</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6">
          
          {/* Customer Selection / Creation */}
          <div className="space-y-3">
            <Label className="text-[12px] text-adu-text-secondary">Customer</Label>
            {!selectedCustomerId ? (
              <div className="space-y-2">
                <Input
                  placeholder="Search existing customer..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="bg-adu-surface border-0 h-10 text-white rounded-none placeholder:text-adu-text-muted"
                  autoFocus
                />
                {customerSearch && filteredCustomers.length > 0 && (
                  <div className="bg-adu-surface rounded-none p-1 border border-white/[0.04]">
                    {filteredCustomers.map(c => (
                      <button
                        key={c.id}
                        onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(c.fullName) }}
                        className="w-full text-left px-3 py-2 text-[13px] text-white hover:bg-white/[0.04] rounded-none transition-colors"
                      >
                        {c.fullName} <span className="text-adu-text-muted text-[11px] ml-2">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
                {customerSearch && filteredCustomers.length === 0 && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="New Name"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="bg-adu-surface border-0 h-10 text-white rounded-none flex-1"
                    />
                    <Input
                      placeholder="Phone"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      className="bg-adu-surface border-0 h-10 text-white rounded-none flex-1"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between bg-adu-surface px-4 py-3 rounded-none border border-adu-periwinkle/20">
                <p className="text-[14px] text-white font-medium">{customerSearch}</p>
                <button onClick={() => { setSelectedCustomerId(null); setCustomerSearch("") }} className="text-[11px] text-adu-periwinkle hover:underline">Change</button>
              </div>
            )}
          </div>

          {/* Service Selection */}
          <div className="space-y-3">
            <Label className="text-[12px] text-adu-text-secondary">Service</Label>
            <Select value={selectedServiceId} onValueChange={(v) => v && setSelectedServiceId(v)}>
              <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-none text-[13px]">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border rounded-none">
                {services.map((svc) => (
                  <SelectItem key={svc.id} value={svc.id} className="text-[13px]">
                    {svc.name} <span className="text-adu-text-muted">({svc.durationMinutes}m)</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Staff Selection */}
            <div className="space-y-3">
              <Label className="text-[12px] text-adu-text-secondary">Available Staff</Label>
              <Select value={selectedStaffId} onValueChange={(v) => v && setSelectedStaffId(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-11 text-white rounded-none text-[13px]">
                  <SelectValue placeholder="Select staff" />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-none">
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="text-[13px]">
                      {s.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Time */}
            <div className="space-y-3">
              <Label className="text-[12px] text-adu-text-secondary">Time</Label>
              <Input
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-white rounded-none text-[13px]"
              />
            </div>
          </div>
          
          {error && <p className="text-[12px] text-adu-critical pt-2 text-center">{error}</p>}
        </div>

        <div className="px-8 py-5 border-t border-white/[0.04] bg-adu-background">
          <Button
            onClick={handleSubmit}
            disabled={submitting || (!selectedCustomerId && !newCustomerName) || !selectedServiceId || !selectedStaffId}
            className="w-full bg-adu-periwinkle text-adu-text-inverse rounded-none h-11 text-[13px] font-semibold"
          >
            {submitting ? "Adding..." : "Confirm Walk-In"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
