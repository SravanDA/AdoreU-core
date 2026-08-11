"use client"

// AdoreU — Quick Quick Sale Sheet
// Minimalist, single-screen quick-sale creation. Designed for under 20s completion.

import { useState, useEffect } from "react"
import { format } from "date-fns"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { listCustomersAction, createCustomerAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction } from "../actions/appointment.actions"
import { toast } from "sonner"
import { ValidationLibrary } from "@/lib/validation-library"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function QuickQuickSaleSheet({ open, onOpenChange, onSuccess }: Props) {
  const [customers, setCustomers] = useState<{ id: string; fullName: string; phone: string }[]>([])
  const [services, setServices] = useState<{ id: string; name: string; durationMinutes: number; price: unknown }[]>([])
  const [staff, setStaff] = useState<{ id: string; fullName: string; roleLegacy: string }[]>([])

  const [customerSearch, setCustomerSearch] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerPhone, setNewCustomerPhone] = useState("")
  const [selectedServiceId, setSelectedServiceId] = useState<string>("")
  const [selectedStaffId, setSelectedStaffId] = useState<string>("")
  const [timeStr, setTimeStr] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filteredCustomers = customers.filter(c => c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone.includes(customerSearch))

  useEffect(() => {
    if (open) {
      listCustomersAction({}).then(res => { 
        if (res.success) {
          const rd = res.data as { customers?: any[] } | any[];
          const data = !Array.isArray(rd) ? rd?.customers : rd;
          setCustomers(Array.isArray(data) ? data : [])
        } 
      })
      listServicesAction({}).then(res => { 
        if (res.success) {
          const rd = res.data as { services?: any[] } | any[];
          const data = !Array.isArray(rd) ? rd?.services : rd;
          setServices(Array.isArray(data) ? data : [])
        } 
      })
      listTeamMembersAction({ status: "active" }).then(res => { 
        if (res.success) {
          const rd = res.data as { staff?: any[] } | any[];
          const data = !Array.isArray(rd) ? rd?.staff : rd;
          setStaff(Array.isArray(data) ? data : [])
        } 
      })
      const now = new Date()
      setTimeStr(`${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`)
    } else {
      setCustomerSearch("")
      setSelectedCustomerId(null)
      setNewCustomerName("")
      setNewCustomerPhone("")
      setSelectedServiceId("")
      setSelectedStaffId("")
      setError(null)
    }
  }, [open])

  async function handleSubmit() {
    setError(null)
    
    // --- REALTIME INSTANT UI RESPONSE ---
    onOpenChange(false)
    if (onSuccess) onSuccess()
    ValidationLibrary.success.appointmentBooked()

    try {
      let customerId = selectedCustomerId
      if (!customerId) {
        if (!newCustomerName || !newCustomerPhone) {
          ValidationLibrary.recovery.actionFailed()
          return
        }
        const createRes = await createCustomerAction({ fullName: newCustomerName, phone: newCustomerPhone, email: "" })
        if (!createRes.success) {
          ValidationLibrary.recovery.actionFailed()
          return
        }
        customerId = createRes.data.id
      }

      const today = new Date()
      const [hours, minutes] = timeStr.split(":").map(Number)
      const startsAt = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours, minutes)
      
      const svc = services.find(s => s.id === selectedServiceId)

      const bookRes = await bookAppointmentAction({
        customerId,
        startsAt,
        type: "walk_in",
        primaryStaffId: selectedStaffId,
        services: [{
          serviceId: selectedServiceId,
          durationMinutes: svc?.durationMinutes || 30,
          price: svc?.price || 0,
          staffId: selectedStaffId,
          sortOrder: 0
        }]
      })

      if (!bookRes.success) {
        ValidationLibrary.recovery.cannotReserve()
      } else if (onSuccess) {
        onSuccess()
      }
    } catch (e: any) {
      ValidationLibrary.recovery.actionFailed()
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] sm:max-w-[480px] flex flex-col p-0 bg-adu-background border-adu-border">
        <SheetHeader className="px-8 pt-8 pb-4">
          <SheetTitle className="text-[1.3rem] font-medium text-adu-text tracking-tight">Quick Quick Sale</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6">
          <div className="space-y-3">
            <Label className="text-caption2 text-adu-text-secondary">Guest</Label>
            {!selectedCustomerId ? (
              <div className="space-y-2">
                <Input
                  placeholder="Search guests..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="bg-adu-surface border-0 h-6 text-adu-text rounded-[12px] placeholder:text-adu-text-muted"
                  autoFocus
                />
                {customerSearch && filteredCustomers.length > 0 && (
                  <div className="bg-adu-surface rounded-[12px] p-1 border border-adu-border">
                    {filteredCustomers.map(c => (
                      <Button
                        key={c.id}
                        onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(c.fullName) }}
                        className="w-full text-left px-3 py-2 text-caption text-adu-text hover:bg-adu-surface-hover rounded-[12px] transition-colors"
                      >
                        {c.fullName} <span className="text-adu-text-muted text-micro ml-2">{c.phone}</span>
                      </Button>
                    ))}
                  </div>
                )}
                {customerSearch && filteredCustomers.length === 0 && (
                  <div className="flex gap-2">
                    <Input
                      placeholder="New Name"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="bg-adu-surface border-0 h-6 text-adu-text rounded-[12px] flex-1"
                    />
                    <Input
                      placeholder="Phone"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      className="bg-adu-surface border-0 h-6 text-adu-text rounded-[12px] flex-1"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between bg-adu-surface px-4 py-3 rounded-[12px] border border-adu-periwinkle/20">
                <p className="text-body text-adu-text font-medium">{customerSearch}</p>
                <Button onClick={() => { setSelectedCustomerId(null); setCustomerSearch("") }} className="text-micro text-adu-periwinkle hover:underline">Change</Button>
              </div>
            )}
          </div>

          {/* Service Selection */}
          <div className="space-y-3">
            <Label className="text-caption2 text-adu-text-secondary">Service</Label>
            <Select value={selectedServiceId} onValueChange={(v) => v && setSelectedServiceId(v)}>
              <SelectTrigger className="bg-adu-surface border-0 h-10 text-adu-text rounded-[12px] text-caption">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border rounded-[12px]">
                {services.map((svc) => (
                  <SelectItem key={svc.id} value={svc.id} className="text-caption">
                    {svc.name} <span className="text-adu-text-muted">({svc.durationMinutes}m)</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* staff Selection */}
            <div className="space-y-3">
              <Label className="text-caption2 text-adu-text-secondary">Available team members</Label>
              <Select value={selectedStaffId} onValueChange={(v) => v && setSelectedStaffId(v)}>
                <SelectTrigger className="bg-adu-surface border-0 h-10 text-adu-text rounded-[12px] text-caption">
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border rounded-[12px]">
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="text-caption">
                      {s.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Time */}
            <div className="space-y-3">
              <Label className="text-caption2 text-adu-text-secondary">Time</Label>
              <Input
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-adu-text rounded-[12px] text-caption"
              />
            </div>
          </div>
        </div>

        <div className="px-8 py-5 border-t border-adu-border bg-adu-background">
          <Button
            onClick={handleSubmit}
            disabled={submitting || (!selectedCustomerId && !newCustomerName) || !selectedServiceId || !selectedStaffId}
            className="w-full bg-adu-periwinkle text-adu-text-inverse text-caption font-medium"
          >
            {submitting ? "Adding..." : "Confirm Quick Sale"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
