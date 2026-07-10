"use client"

import { useState, useEffect } from "react"
import { addMinutes } from "date-fns"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Loader2 } from "lucide-react"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { bookAppointmentAction } from "../actions/appointment.actions"
import { ClientSelectionPanel, type ClientData } from "./booking/client-selection-panel"
import { ServiceSelectionPanel, type ServiceData, type SelectedService } from "./booking/service-selection-panel"
import { toast } from "sonner"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked: () => void
  prefilledCustomerId?: string
  prefilledCustomerName?: string
  prefilledStaffId?: string
  prefilledTime?: Date
  prefilledServiceIds?: string[]
  onCheckoutRequested?: (appointment: any) => void
}

export function BookAppointmentSheet({ 
  open, 
  onOpenChange, 
  onBooked, 
  prefilledCustomerId, 
  prefilledCustomerName, 
  prefilledStaffId, 
  prefilledTime, 
  prefilledServiceIds,
  onCheckoutRequested
}: Props) {
  // Data
  const [customers, setCustomers] = useState<ClientData[]>([])
  const [services, setServices] = useState<ServiceData[]>([])
  const [staffMembers, setStaffMembers] = useState<any[]>([])
  
  // Selections
  const [selectedCustomer, setSelectedCustomer] = useState<ClientData | null>(null)
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [baseStartTime, setBaseStartTime] = useState<Date>(new Date())

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setLoading(true)
      Promise.all([
        listCustomersAction(),
        listServicesAction({ includeRelations: true }),
        listTeamMembersAction({ status: "active" })
      ]).then(([cRes, sRes, tRes]) => {
        if (cRes.success) {
          const cData = (cRes.data as any).customers || []
          setCustomers(cData.map((c: any) => ({
            id: c.id,
            fullName: c.fullName,
            email: c.email,
            phone: c.phone
          })))
        }
        if (sRes.success) {
          const sData = (sRes.data as any).services || []
          setServices(sData.map((s: any) => ({
            id: s.id,
            name: s.name,
            durationMinutes: s.durationMinutes || 60,
            price: Number(s.price || 0),
            category: s.category?.name || "Uncategorized",
            extraTimeType: s.extraTimeType,
            extraTimeMinutes: s.extraTimeMinutes,
            onlineBookingEnabled: s.onlineBookingEnabled,
            commissionEnabled: s.commissionEnabled,
            luxuryTier: s.luxuryTier,
            consultationRequirement: s.consultationRequirement,
            requiresPatchTest: s.requiresPatchTest,
            liabilityWaiverRequired: s.liabilityWaiverRequired,
            taxRate: s.taxRate,
            serviceResources: s.serviceResources,
            serviceProducts: s.serviceProducts,
            staffServices: s.staffServices,
          })))
        }
        if (tRes.success) {
          const staffArr = Array.isArray(tRes.data) ? tRes.data : ((tRes.data as any).members || (tRes.data as any).items || [])
          const proStaff = staffArr.filter((m: any) => m.role === "professional" || m.role === "owner")
          setStaffMembers(proStaff)
        }
        setLoading(false)
      }).catch((e) => {
        console.error(e)
        setLoading(false)
      })

      if (prefilledCustomerId && prefilledCustomerName) {
        setSelectedCustomer({ id: prefilledCustomerId, fullName: prefilledCustomerName })
      } else {
        setSelectedCustomer(null)
      }

      if (prefilledTime) {
        setBaseStartTime(prefilledTime)
      } else {
        const d = new Date()
        d.setMinutes(d.getMinutes() > 30 ? 60 : 30, 0, 0)
        setBaseStartTime(d)
      }

      setSelectedServices([])
      setError("")
    }
  }, [open, prefilledCustomerId, prefilledCustomerName, prefilledTime, prefilledServiceIds])

  // Recalculate start times based on base time and durations
  useEffect(() => {
    setSelectedServices(prev => {
      let currentStart = new Date(baseStartTime)
      let changed = false
      const updated = prev.map(s => {
        if (s.startTime.getTime() !== currentStart.getTime()) changed = true
        const sUpdated = { ...s, startTime: new Date(currentStart) }
        currentStart = addMinutes(currentStart, s.durationMinutes)
        return sUpdated
      })
      return changed ? updated : prev
    })
  }, [baseStartTime, selectedServices.length])

  const handleAddService = (svc: ServiceData) => {
    const defaultStaff = prefilledStaffId ? staffMembers.find(m => m.id === prefilledStaffId) || staffMembers[0] : staffMembers[0]
    
    let startTime = new Date(baseStartTime)
    if (selectedServices.length > 0) {
      const lastSvc = selectedServices[selectedServices.length - 1]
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
      startTime
    }

    setSelectedServices(prev => [...prev, newSvc])
  }

  const handleRemoveService = (id: string) => {
    setSelectedServices(prev => prev.filter(s => s.id !== id))
  }

  const handleBook = async (isCheckout: boolean = false) => {
    if (!selectedCustomer) {
      toast.error("Please select a client or select Walk-In")
      return
    }

    if (selectedServices.length === 0) {
      toast.error("Please select at least one service")
      return
    }

    setSubmitting(true)
    setError("")

    // Find the first required resource from the selected services
    let requiredResourceId: string | undefined = undefined;
    for (const s of selectedServices) {
      const fullServiceData = services.find(svc => svc.id === s.serviceId);
      if (fullServiceData?.serviceResources?.length) {
        const requiredResource = fullServiceData.serviceResources.find((sr: any) => sr.isRequired);
        if (requiredResource) {
          requiredResourceId = requiredResource.resourceId;
          break; // Assign the first required resource found
        }
      }
    }

    const result = await bookAppointmentAction({
      customerId: selectedCustomer?.id === "walk-in" ? undefined : selectedCustomer?.id,
      primaryStaffId: selectedServices[0].staffId,
      resourceId: requiredResourceId,
      startsAt: baseStartTime,
      type: selectedCustomer?.id === "walk-in" ? "walk_in" : "scheduled",
      services: selectedServices.map((s) => ({
        serviceId: s.serviceId,
        staffId: s.staffId,
      })),
      overrideConflict: true 
    })

    setSubmitting(false)
    if (result.success) {
      onBooked()
      onOpenChange(false)
      if (isCheckout && onCheckoutRequested && result.data) {
        onCheckoutRequested(result.data)
      } else if (isCheckout) {
        toast.error("Could not load checkout data.")
      }
    } else {
      toast.error(result.error || "Failed to book")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 border-none shadow-2xl justify-end !w-full"
        >
        {loading ? (
          <div className="w-[720px] h-full flex flex-col items-center justify-center bg-black border-l border-white/10 shadow-2xl">
            <Loader2 className="w-6 h-6 animate-spin text-white/50" />
          </div>
        ) : (
          <div className="flex h-full bg-black border-l border-white/10 shadow-2xl">
            <ClientSelectionPanel 
              customers={customers}
              selectedCustomer={selectedCustomer}
              onSelectCustomer={setSelectedCustomer}
            />
            
            <ServiceSelectionPanel 
              services={services}
              selectedServices={selectedServices}
              selectedCustomer={selectedCustomer}
              baseStartTime={baseStartTime}
              onAddService={handleAddService}
              onRemoveService={handleRemoveService}
              onClose={() => onOpenChange(false)}
              onSave={() => handleBook(false)}
              onCheckout={() => handleBook(true)}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
