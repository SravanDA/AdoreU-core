"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: any) => Promise<void>
  staff: any[]
  initialDate?: Date
}

export function AddToWaitlistSheet({ open, onOpenChange, onSave, staff, initialDate }: Props) {
  const [loading, setLoading] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [customers, setCustomers] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])

  const [formData, setFormData] = useState({
    customerId: "",
    serviceId: "any",
    staffId: "any",
    preferredDate: initialDate ? initialDate.toISOString().split("T")[0] : "",
    preferredTime: "any",
    notes: ""
  })

  const handleSubmit = async () => {
    if (!formData.customerId) return
    setLoading(true)
    await onSave({
      customerId: formData.customerId,
      serviceId: formData.serviceId === "any" ? null : formData.serviceId,
      staffId: formData.staffId === "any" ? null : formData.staffId,
      preferredDate: formData.preferredDate ? new Date(formData.preferredDate) : null,
      preferredTime: formData.preferredTime === "any" ? null : formData.preferredTime,
      notes: formData.notes || null
    })
    setLoading(false)
    onOpenChange(false)
  }

  // Load data when opened
  if (open && !dataLoaded) {
    setDataLoaded(true)
    Promise.all([
      listCustomersAction({}),
      listServicesAction({ isActive: true })
    ]).then(([cRes, sRes]) => {
      if (cRes.success) {
        const data = cRes.data as { customers?: any[] } | any[];
        setCustomers(Array.isArray(data) ? data : data?.customers || []);
      }
      if (sRes.success) {
        const data = sRes.data as { services?: any[] } | any[];
        setServices(Array.isArray(data) ? data : data?.services || []);
      }
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:max-w-[400px] bg-adu-background p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4 border-b border-adu-border">
          <SheetTitle className="text-[1.3rem] font-semibold text-adu-text tracking-tight">Add to Waitlist</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="space-y-3">
            <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Guest *</Label>
            <Select value={formData.customerId} onValueChange={v => setFormData({ ...formData, customerId: v || "" })}>
              <SelectTrigger className="bg-adu-surface border-adu-border">
                <SelectValue placeholder="Select a guest..." />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border">
                {customers.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.fullName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Preferred Service</Label>
            <Select value={formData.serviceId} onValueChange={v => setFormData({ ...formData, serviceId: v || "any" })}>
              <SelectTrigger className="bg-adu-surface border-adu-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border">
                <SelectItem value="any">Any Service</SelectItem>
                {services.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Preferred Professional</Label>
            <Select value={formData.staffId} onValueChange={v => setFormData({ ...formData, staffId: v || "any" })}>
              <SelectTrigger className="bg-adu-surface border-adu-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-adu-surface border-adu-border">
                <SelectItem value="any">Any Professional</SelectItem>
                {staff.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.fullName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Preferred Date</Label>
              <Input 
                type="date"
                value={formData.preferredDate}
                onChange={e => setFormData({ ...formData, preferredDate: e.target.value })}
                className="bg-adu-surface border-adu-border text-adu-text"
              />
            </div>
            <div className="space-y-3">
              <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Time of Day</Label>
              <Select value={formData.preferredTime} onValueChange={v => setFormData({ ...formData, preferredTime: v || "any" })}>
                <SelectTrigger className="bg-adu-surface border-adu-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-adu-surface border-adu-border">
                  <SelectItem value="any">Any Time</SelectItem>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-micro uppercase tracking-wider text-adu-text-secondary font-semibold">Internal Notes</Label>
            <Input 
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g., Needs to be done before 3PM..."
              className="bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
        </div>

        <SheetFooter className="p-8 border-t border-adu-border bg-adu-surface/50">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-full bg-transparent border-adu-border hover:bg-adu-surface hover:text-adu-text">
            Cancel
          </Button>
          <Button disabled={!formData.customerId || loading} onClick={handleSubmit} className="rounded-full bg-adu-neon hover:bg-adu-neon/90 text-adu-background font-medium">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Add to Waitlist
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
