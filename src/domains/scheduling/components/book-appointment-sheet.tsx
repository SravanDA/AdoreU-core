"use client"

import { useState, useEffect, useRef } from "react"
import { addMinutes } from "date-fns"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Loader2, X, Maximize2, Minimize2, Settings } from "lucide-react"
import { bookAppointmentAction, bookSeriesAction } from "../actions/appointment.actions"
import { ClientSelectionPanel, type ClientData } from "./booking/client-selection-panel"
import { ServiceSelectionPanel, type ServiceData, type SelectedService } from "./booking/service-selection-panel"
import { toast } from "sonner"
import { useDraft } from "@/lib/hooks/use-draft"
import { showDraftRecoveryToast } from "@/components/ui/draft-recovery-toast"
import { useCatalog } from "@/lib/catalog-context"
import { ClientDetailPanel } from "./appointment-detail/client-detail-panel"
import { format } from "date-fns"

export interface BookingPreview {
  staffId: string
  staffName: string
  startsAt: Date
  totalDuration: number
  services: { name: string; durationMinutes: number; price: number }[]
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onBooked: () => void
  onBookedOptimistic?: (optimisticAppointment: any) => void
  prefilledCustomerId?: string
  prefilledCustomerName?: string
  prefilledStaffId?: string
  prefilledTime?: Date
  prefilledServiceIds?: string[]
  onCheckoutRequested?: (appointment: any) => void
  onBookingPreviewChange?: (preview: BookingPreview | null) => void
}

export function BookAppointmentSheet({ 
  open, 
  onOpenChange, 
  onBooked, 
  onBookedOptimistic,
  prefilledCustomerId, 
  prefilledCustomerName, 
  prefilledStaffId, 
  prefilledTime, 
  prefilledServiceIds,
  onCheckoutRequested,
  onBookingPreviewChange
}: Props) {
  // Data from Global Cache
  const { customers, services, staff: allStaff, resources, loading, hasLoaded, reloadCatalog } = useCatalog()
  const staffMembers = allStaff.filter(m => m.roleLegacy === "professional" || m.roleLegacy === "owner")


  useEffect(() => {
    if (open && !hasLoaded && !loading) {
      reloadCatalog()
    }
  }, [open, hasLoaded, loading, reloadCatalog])
  
  // Selections
  const [selectedCustomer, setSelectedCustomer] = useState<ClientData | null>(null)
  const [isSelectingClient, setIsSelectingClient] = useState(false)
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [baseStartTime, setBaseStartTime] = useState<Date>(new Date())

  // Recurrence & Notes
  const [recurrenceFrequency, setRecurrenceFrequency] = useState("none")
  const [recurrenceCount, setRecurrenceCount] = useState(1)
  const [appointmentNote, setAppointmentNote] = useState("")

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const draftPromptedRef = useRef(false)

  interface BookingDraft {
    selectedCustomer: ClientData | null
    selectedServices: SelectedService[]
    baseStartTime: string // serialized Date
    recurrenceFrequency?: string
    recurrenceCount?: number
  }

  const { draft, saveDraft, clearDraft, hasDraft, getDraft } = useDraft<BookingDraft>({
    key: "adoreu:draft:booking",
    ttlMs: 7_200_000,
  })

  // Auto-save draft on every change
  useEffect(() => {
    // Only save if there's actually something worth saving
    if (selectedCustomer || selectedServices.length > 0) {
      saveDraft({
        selectedCustomer,
        selectedServices,
        baseStartTime: baseStartTime.toISOString()
      })
    }
  }, [selectedCustomer, selectedServices, baseStartTime, saveDraft])

  useEffect(() => {
    if (open) {
      if (!loading) {
        const isPrefilled = prefilledCustomerId || prefilledTime || prefilledServiceIds
        const currentDraft = getDraft()
        
        // If explicitly prefilled, always start fresh.
        if (isPrefilled) {
          initializeFreshState()
        } 
        // If no draft exists, start fresh.
        else if (!currentDraft) {
          initializeFreshState()
        } 
        // If draft exists but local state is empty (meaning they just mounted or refreshed)
        else if (!draftPromptedRef.current && !selectedCustomer && selectedServices.length === 0) {
          draftPromptedRef.current = true
          showDraftRecoveryToast({
            type: "booking",
            summary: `${currentDraft.selectedCustomer?.fullName || "Quick Sale"} — ${currentDraft.selectedServices.length} service(s)`,
            onResume: () => {
              if (currentDraft.selectedCustomer) setSelectedCustomer(currentDraft.selectedCustomer)
              if (currentDraft.baseStartTime) setBaseStartTime(new Date(currentDraft.baseStartTime))
              
              const validatedServices = currentDraft.selectedServices.filter(draftSvc => 
                services.some((catalogSvc: any) => catalogSvc.id === draftSvc.serviceId)
              ).map(draftSvc => {
                return {
                  ...draftSvc,
                  startTime: new Date(draftSvc.startTime)
                }
              })
              
              if (validatedServices.length < currentDraft.selectedServices.length) {
                toast.info(`${currentDraft.selectedServices.length - validatedServices.length} service(s) were removed as they are no longer in the catalog.`)
              }
              
              setSelectedServices(validatedServices)
            },
            onDiscard: () => {
              clearDraft()
              initializeFreshState()
            }
          })
        }
      }
    } else {
      // Reset the prompted ref when closed
      draftPromptedRef.current = false
    }

    function initializeFreshState() {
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
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loading, prefilledCustomerId, prefilledCustomerName, prefilledTime, prefilledServiceIds])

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
  }, [baseStartTime, selectedServices.length, selectedServices.map(s => s.durationMinutes).join(',')])

  // Phase 3: Emit real-time preview to calendar
  useEffect(() => {
    if (!onBookingPreviewChange) return
    if (!open || selectedServices.length === 0) {
      onBookingPreviewChange(null)
      return
    }
    const firstStaff = selectedServices[0]
    const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0)
    onBookingPreviewChange({
      staffId: firstStaff.staffId,
      staffName: firstStaff.staffName,
      startsAt: baseStartTime,
      totalDuration,
      services: selectedServices.map(s => ({ name: s.serviceName, durationMinutes: s.durationMinutes, price: s.price }))
    })
  }, [open, selectedServices, baseStartTime, onBookingPreviewChange])

  // Clear preview on unmount/close
  useEffect(() => {
    if (!open && onBookingPreviewChange) {
      onBookingPreviewChange(null)
    }
  }, [open, onBookingPreviewChange])

  const handleAddService = (svc: ServiceData) => {
    // Smart staff assignment: prefilled > previous service > first eligible
    let assignedStaff: { id: string; fullName: string } | null = null

    if (prefilledStaffId) {
      const found = staffMembers.find(m => m.id === prefilledStaffId)
      if (found) assignedStaff = found
    }

    if (!assignedStaff && selectedServices.length > 0) {
      const prevStaffId = selectedServices[selectedServices.length - 1].staffId
      if (prevStaffId) {
        // Check if the previous staff is eligible for this new service
        const isEligible = svc.staffServices?.some((ss: any) => ss.staffId === prevStaffId)
        if (isEligible) {
          const found = staffMembers.find(m => m.id === prevStaffId)
          if (found) assignedStaff = found
        }
      }
    }

    if (!assignedStaff && svc.staffServices?.length) {
      const eligibleIds = new Set(svc.staffServices.map((ss: any) => ss.staffId))
      const eligible = staffMembers.filter(s => eligibleIds.has(s.id))
      if (eligible.length > 0) assignedStaff = eligible[0]
    }

    if (!assignedStaff && staffMembers.length > 0) {
      assignedStaff = staffMembers[0]
    }

    // Smart resource assignment: auto-assign if exactly one required resource
    let autoResourceId: string | null = null
    let autoResourceName: string | null = null
    if (svc.serviceResources?.length) {
      const required = svc.serviceResources.filter((sr: any) => sr.isRequired)
      if (required.length === 1) {
        const res = resources.find(r => r.id === required[0].resourceId)
        if (res) {
          autoResourceId = res.id
          autoResourceName = res.name
        }
      }
    }
    
    let startTime = new Date(baseStartTime)
    if (selectedServices.length > 0) {
      const lastSvc = selectedServices[selectedServices.length - 1]
      startTime = addMinutes(lastSvc.startTime, lastSvc.durationMinutes)
    }

    const newSvc: SelectedService = {
      id: Math.random().toString(36).substring(7),
      serviceId: svc.id,
      serviceName: svc.name,
      staffId: assignedStaff?.id || "",
      staffName: assignedStaff?.fullName || "",
      resourceId: autoResourceId,
      resourceName: autoResourceName,
      durationMinutes: svc.durationMinutes + (svc.extraTimeMinutes || 0),
      price: svc.price,
      depositRequired: svc.depositRequired,
      depositAmount: svc.depositAmount,
      startTime
    }

    setSelectedServices(prev => [...prev, newSvc])
  }

  const handleRemoveService = (id: string) => {
    setSelectedServices(prev => prev.filter(s => s.id !== id))
  }

  const handleBook = async (isCheckout: boolean = false) => {
    if (submitting) return;
    
    // Auto-assign Quick Sale if left empty
    const effectiveCustomer = selectedCustomer || { id: "quick-sale", fullName: "Quick Sale" } as ClientData;

    if (selectedServices.length === 0) {
      toast.error("Please select at least one service")
      return
    }

    // Use per-service resource if available, falling back to first service's resource for appointment-level
    let finalResourceId: string | undefined = undefined;
    for (const s of selectedServices) {
      if (s.resourceId) {
        finalResourceId = s.resourceId;
        break;
      }
    }

    const baseInput = {
      customerId: effectiveCustomer.id === "quick-sale" ? undefined : effectiveCustomer.id,
      primaryStaffId: selectedServices[0].staffId,
      resourceId: finalResourceId,
      startsAt: baseStartTime,
      type: effectiveCustomer.id === "quick-sale" ? "walk_in" : "scheduled",
      services: selectedServices.map((s) => ({
        serviceId: s.serviceId,
        staffId: s.staffId,
        resourceId: s.resourceId || undefined,
      })),
      notes: appointmentNote.trim() || undefined,
      overrideConflict: true 
    }

    // --- INSTANT OPTIMISTIC INSERT (0ms perceived delay) ---
    const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0)
    const optimisticEndsAt = addMinutes(baseStartTime, totalDuration)
    const optimisticId = `optimistic-${Date.now()}`
    const optimisticAppointment = {
      id: optimisticId,
      workspaceId: "", // will be filled by server
      customerId: effectiveCustomer.id === "quick-sale" ? null : effectiveCustomer.id,
      customer: effectiveCustomer.id === "quick-sale" ? null : {
        id: effectiveCustomer.id,
        fullName: effectiveCustomer.fullName,
        phone: (effectiveCustomer as any).phone || null,
        isVip: (effectiveCustomer as any).isVip || false,
        avatarUrl: (effectiveCustomer as any).avatarUrl || null,
      },
      primaryStaffId: selectedServices[0].staffId,
      primaryStaff: {
        id: selectedServices[0].staffId,
        fullName: selectedServices[0].staffName,
        avatarUrl: null,
      },
      resourceId: finalResourceId || null,
      resource: null,
      status: "booked",
      startsAt: baseStartTime,
      endsAt: optimisticEndsAt,
      estimatedDurationMinutes: totalDuration,
      type: effectiveCustomer.id === "quick-sale" ? "walk_in" : "scheduled",
      notes: appointmentNote.trim() || null,
      appointmentServices: selectedServices.map((s, idx) => ({
        id: `optimistic-svc-${idx}`,
        serviceId: s.serviceId,
        service: { id: s.serviceId, name: s.serviceName, price: s.price },
        durationMinutes: s.durationMinutes,
        price: s.price,
        sortOrder: idx,
        staff: [{ id: `optimistic-staff-${idx}`, staffId: s.staffId, staff: { id: s.staffId, fullName: s.staffName } }],
      })),
      _optimistic: true,
    }

    clearDraft()
    // Inject optimistic card into calendar instantly — no network call
    if (onBookedOptimistic) {
      onBookedOptimistic(optimisticAppointment)
    }
    onOpenChange(false)
    toast.success("Appointment created!")

    // Perform server persistence in background
    try {
      const result = recurrenceFrequency !== "none" 
        ? await bookSeriesAction({
            ...baseInput,
            frequency: recurrenceFrequency,
            recurrenceCount
          })
        : await bookAppointmentAction(baseInput, isCheckout)

      if (result.success) {
        const rd = result.data as { appointments?: any[] } | any;
        const appointmentData = recurrenceFrequency !== "none" ? rd?.appointments?.[0] : rd;
        if (isCheckout && onCheckoutRequested && appointmentData) {
          onCheckoutRequested(appointmentData)
        }
        // Silent reconciliation — replace optimistic card with real server data
        onBooked()
      } else {
        toast.error(result.error || "Failed to persist appointment")
        // Reconcile to remove the optimistic card
        onBooked()
      }
    } catch (err: any) {
      toast.error("Error creating appointment")
      // Reconcile to remove the optimistic card
      onBooked()
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="!w-fit flex flex-col h-full outline-none p-0 transition-all duration-300"
        style={{ background: 'var(--background)' }}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between px-6 py-4 shrink-0"
          style={{ borderBottom: '0.5px solid var(--border)', background: 'var(--background)' }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)', letterSpacing: '-0.011em' }}>
            New Appointment
          </h2>
          <button 
            onClick={() => onOpenChange(false)}
            className="w-5 h-5 flex items-center justify-center transition-colors hover:opacity-80"
            style={{ borderRadius: '6px', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!hasLoaded ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-adu-text-secondary" />
          </div>
        ) : (
          <div className="flex-1 flex flex-row min-h-0">
            {/* Left Panel (Dynamic Width) — Client Context or Selection */}
            <div 
              className={`shrink-0 h-full flex flex-col border-r transition-[width] duration-300 ease-in-out overflow-hidden ${!selectedCustomer && !isSelectingClient ? 'w-[160px]' : 'w-[320px]'}`} 
              style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
            >
              {!selectedCustomer ? (
                <ClientSelectionPanel 
                  customers={customers}
                  selectedCustomer={selectedCustomer}
                  onSelectCustomer={setSelectedCustomer}
                  isSelecting={isSelectingClient}
                  setIsSelecting={setIsSelectingClient}
                />
              ) : (
                <ClientDetailPanel 
                  customer={selectedCustomer} 
                  onClearClient={() => setSelectedCustomer(null)}
                />
              )}
            </div>
            
            {/* Right Panel (Fixed Width) — Catalog or Summary */}
            <div className="w-[420px] shrink-0 flex flex-col h-full min-w-0 bg-background">
              <ServiceSelectionPanel 
                services={services}
                selectedServices={selectedServices}
                selectedCustomer={selectedCustomer}
                baseStartTime={baseStartTime}
                onAddService={handleAddService}
                onRemoveService={handleRemoveService}
                onUpdateService={(id, updates) => {
                  setSelectedServices(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
                }}
                staffMembers={staffMembers}
                resources={resources}
                onClose={() => onOpenChange(false)}
                onSave={() => handleBook(false)}
                onCheckout={() => handleBook(true)}
                submitting={submitting}
                recurrenceFrequency={recurrenceFrequency}
                recurrenceCount={recurrenceCount}
                onChangeRecurrenceFrequency={setRecurrenceFrequency}
                onChangeRecurrenceCount={setRecurrenceCount}
                appointmentNote={appointmentNote}
                onChangeAppointmentNote={setAppointmentNote}
                title="Services"
              />
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
