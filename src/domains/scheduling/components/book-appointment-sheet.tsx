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
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([])
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null)
  const [baseStartTime, setBaseStartTime] = useState<Date>(new Date())

  // Recurrence
  const [recurrenceFrequency, setRecurrenceFrequency] = useState("none")
  const [recurrenceCount, setRecurrenceCount] = useState(1)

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
            summary: `${currentDraft.selectedCustomer?.fullName || "Walk-In"} — ${currentDraft.selectedServices.length} service(s)`,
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
    
    if (!selectedCustomer) {
      toast.error("Please select a client or select Walk-In")
      return
    }

    if (selectedServices.length === 0) {
      toast.error("Please select at least one service")
      return
    }

    // Use the user-selected resource, falling back to auto-suggested required resource
    let finalResourceId: string | undefined = selectedResourceId || undefined;
    if (!finalResourceId) {
      for (const s of selectedServices) {
        const fullServiceData = services.find(svc => svc.id === s.serviceId);
        if (fullServiceData?.serviceResources?.length) {
          const requiredResource = fullServiceData.serviceResources.find((sr: any) => sr.isRequired);
          if (requiredResource) {
            finalResourceId = requiredResource.resourceId;
            break;
          }
        }
      }
    }

    const baseInput = {
      customerId: selectedCustomer?.id === "walk-in" ? undefined : selectedCustomer?.id,
      primaryStaffId: selectedServices[0].staffId,
      resourceId: finalResourceId,
      startsAt: baseStartTime,
      type: selectedCustomer?.id === "walk-in" ? "walk_in" : "scheduled",
      services: selectedServices.map((s) => ({
        serviceId: s.serviceId,
        staffId: s.staffId,
      })),
      overrideConflict: true 
    }

    // --- REALTIME INSTANT UI RESPONSE (0ms delay) ---
    clearDraft()
    onBooked()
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
        // Refresh UI state to ensure total sync with server ID
        onBooked()
      } else {
        toast.error(result.error || "Failed to persist appointment")
        onBooked()
      }
    } catch (err: any) {
      toast.error("Error creating appointment")
      onBooked()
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
          <div className="w-[720px] h-full flex flex-col items-center justify-center bg-adu-background border-l border-transparent bg-clip-padding will-change-transform">
            <Loader2 className="w-6 h-6 animate-spin text-adu-text-secondary" />
          </div>
        ) : (
          <div className="flex h-full bg-adu-background border-l border-transparent bg-clip-padding will-change-transform">
            {/* ─── Left Icon Strip (Fresha pattern) ─── */}
            <div className="w-[56px] h-full flex flex-col items-center pt-6 gap-3 shrink-0">
              <button
                onClick={() => onOpenChange(false)}
                className="w-10 h-10 rounded-full border border-adu-border flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                className="w-10 h-10 rounded-full border border-adu-border flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
                aria-label="Expand"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                className="w-10 h-10 rounded-full border border-adu-border flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
                aria-label="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>

            {/* ─── Client Panel ─── */}
            <ClientSelectionPanel 
              customers={customers}
              selectedCustomer={selectedCustomer}
              onSelectCustomer={setSelectedCustomer}
            />
            
            {/* ─── Service Panel ─── */}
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
              selectedResourceId={selectedResourceId}
              onSelectResource={setSelectedResourceId}
              onClose={() => onOpenChange(false)}
              onSave={() => handleBook(false)}
              onCheckout={() => handleBook(true)}
              submitting={submitting}
              recurrenceFrequency={recurrenceFrequency}
              recurrenceCount={recurrenceCount}
              onChangeRecurrenceFrequency={setRecurrenceFrequency}
              onChangeRecurrenceCount={setRecurrenceCount}
            />
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
