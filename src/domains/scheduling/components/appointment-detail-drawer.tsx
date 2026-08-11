"use client"

import { useState, useEffect } from "react"
import { format, setMinutes, setHours } from "date-fns"
import {
  confirmAppointmentAction,
  checkInAppointmentAction,
  startServiceAction,
  updateAppointmentStatusAction,
  completeAppointmentAction,
  cancelAppointmentAction,
  rescheduleAppointmentAction,
  noShowAppointmentAction,
  addServiceNoteAction,
  updateAppointmentAction,
  updateAppointmentServicesAction,
  validateAppointmentChangesAction
} from "../actions/appointment.actions"
import { generateExpressBookingLinkAction } from "../actions/express-booking.actions"
import { getCustomerProfileAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { getAppointmentMediaAction } from "../actions/media.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listResourcesAction } from "../actions/resource.actions"
import { listCustomersAction } from "@/domains/guest/actions/customer.actions"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Loader2, X } from "lucide-react"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { toast } from "sonner"
import type { AppointmentDetail } from "../types/appointment.types"
import { ClientDetailPanel } from "./appointment-detail/client-detail-panel"
import { ServiceDetailPanel } from "./appointment-detail/service-detail-panel"
import { ServiceSelectionPanel, type ServiceData, type SelectedService } from "./booking/service-selection-panel"
import { ClientSelectionPanel, type ClientData } from "./booking/client-selection-panel"

// ─── Types ─────────────────────────────────────────────────────
type RightPanelView = "catalog" | "summary" | "client_select"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: AppointmentDetail | null
  onUpdate: (updatedAppointment?: any) => void
  onCheckout?: (appointment: AppointmentDetail) => void
  onRebook?: (appointment: AppointmentDetail) => void
  onReschedule?: (appointment: AppointmentDetail) => void
}

const STATUS_CONFIG: Record<string, { dot: string; label: string; }> = {
  booked: { dot: "bg-adu-accent/10", label: "Booked" },
  confirmed: { dot: "bg-adu-accent", label: "Confirmed" },
  checked_in: { dot: "bg-adu-warning", label: "Arrived" },
  arrived: { dot: "bg-adu-warning", label: "Arrived" },
  in_service: { dot: "bg-adu-success", label: "Started" },
  started: { dot: "bg-adu-success", label: "Started" },
  service_complete: { dot: "bg-adu-accent/10", label: "Done" },
  checkout_pending: { dot: "bg-adu-accent/10", label: "Done" },
  completed: { dot: "bg-adu-accent", label: "Paid" },
  cancelled: { dot: "bg-adu-critical/10", label: "Cancelled" },
  no_show: { dot: "bg-adu-surface", label: "No Show" },
}

export function AppointmentDetailDrawer({ open, onOpenChange, appointment, onUpdate, onCheckout, onRebook, onReschedule }: Props) {
  const [acting, setActing] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [noShowOpen, setNoShowOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  
  // ─── Contextual Right Panel State Machine ────────────────────
  // "catalog" = service browse/search (default for new or when "Add service" clicked)
  // "summary" = appointment summary (after service selected)
  const [rightPanel, setRightPanel] = useState<"catalog" | "summary">("catalog")
  
  // Service management
  const [isSelectingClient, setIsSelectingClient] = useState(false)
  const [draftServices, setDraftServices] = useState<SelectedService[]>([])
  const [isSavingServices, setIsSavingServices] = useState(false)
  
  // Note Form
  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)
  
  // Catalogs
  const [staffList, setStaffList] = useState<any[]>([])
  const [serviceCatalog, setServiceCatalog] = useState<ServiceData[]>([])
  const [customerList, setCustomerList] = useState<ClientData[]>([])
  const [resourceList, setResourceList] = useState<any[]>([])
  const [editResourceId, setEditResourceId] = useState<string | null>(null)

  const services = appointment ? appointment.appointmentServices || [] : []
  const hasServices = services.length > 0
  const hasCustomer = appointment ? !!appointment.customer : false

  // ─── Determine initial panel view ────────────────────────────
  useEffect(() => {
    if (open && appointment) {
      const svcCount = appointment.appointmentServices?.length || 0
      if (svcCount > 0) setRightPanel("summary")
      else setRightPanel("catalog")
      
      // Initialize draft services from existing appointment
      if (svcCount > 0) {
        setDraftServices(appointment.appointmentServices.map((s: any) => {
          const staffRel = s.staff && s.staff[0]
          return {
            id: s.id,
            serviceId: s.serviceId,
            serviceName: s.service?.name || "Service",
            staffId: staffRel ? staffRel.staffId : (appointment.primaryStaff?.id || "unknown"),
            staffName: staffRel ? staffRel.staff?.fullName : (appointment.primaryStaff?.fullName || "Staff"),
            durationMinutes: s.durationMinutes,
            price: Number(s.price),
            startTime: new Date(appointment.startsAt)
          }
        }))
      }
      
      // Load catalogs
      listTeamMembersAction({}).then(res => res.success && res.data && setStaffList(res.data))
      listServicesAction({}).then(res => res.success && res.data && setServiceCatalog((res.data as any).services || res.data || []))
      listResourcesAction().then(res => res.success && res.data && setResourceList(Array.isArray(res.data) ? res.data : []))
    }
  }, [open, appointment?.id])

  // Load customers when opening
  useEffect(() => {
    if (open && customerList.length === 0) {
      listCustomersAction({}).then((res: any) => {
        if (res.success && res.data) {
          const customers = Array.isArray(res.data) ? res.data : (res.data.customers || [])
          setCustomerList(customers.map((c: any) => ({
            id: c.id,
            fullName: c.fullName,
            email: c.email,
            phone: c.phone,
            avatarUrl: c.avatarUrl,
          })))
        }
      })
    }
  }, [open])

  const handleAction = async (actionFn: () => Promise<any>) => {
    setActing(true)
    const res = await actionFn()
    setActing(false)
    if (res.success) {
      const updatedAppt = res.data?.appointment ? res.data.appointment : res.data
      onUpdate({ ...appointment, ...updatedAppt })
    } else {
      toast.error(res.error || "Action failed")
    }
  }

  // ─── Handle service selection from catalog ───────────────────
  const handleAddServiceFromCatalog = (svc: ServiceData) => {
    const newService: SelectedService = {
      id: Math.random().toString(36).substring(7),
      serviceId: svc.id,
      serviceName: svc.name,
      staffId: appointment?.primaryStaffId || "",
      staffName: appointment?.primaryStaff?.fullName || "Staff",
      durationMinutes: svc.durationMinutes,
      price: svc.price,
      startTime: new Date(appointment?.startsAt || Date.now())
    }
    setDraftServices(prev => [...prev, newService])
    
    // Auto-save the service to the appointment
    const allServices = [...draftServices, newService]
    saveServices(allServices)
    
    // Transition to summary view
    setRightPanel("summary")
  }

  const saveServices = async (svcs: SelectedService[]) => {
    if (!appointment) return
    setIsSavingServices(true)
    const input = svcs.map((s, idx) => ({
      serviceId: s.serviceId,
      durationMinutes: s.durationMinutes,
      price: Number(s.price),
      staffId: s.staffId,
      sortOrder: idx
    }))
    const res = await updateAppointmentServicesAction(appointment.id, input)
    setIsSavingServices(false)
    if (res.success) {
      const r = res as { data?: { appointment?: unknown } | unknown }
      onUpdate(r.data && typeof r.data === 'object' && 'appointment' in r.data ? r.data.appointment : r.data)
    } else {
      toast.error((res as { error?: { message?: string } }).error?.message || "Failed to update services")
    }
  }

  if (!appointment) return null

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
            {(!appointment.customer && services.length === 0) ? "New Appointment" : "Appointment Details"}
          </h2>
          <button 
            onClick={() => onOpenChange(false)}
            className="w-8 h-8 flex items-center justify-center transition-colors hover:opacity-80"
            style={{ borderRadius: '9999px', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-row min-h-0">
          {acting ? (
            <div className="w-full h-full flex flex-col items-center justify-center" style={{ background: 'var(--background)' }}>
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--adu-text-muted)' }} />
            </div>
          ) : appointment.type === "blocked" ? (
            /* Blocked Time View */
            <div className="w-[420px] shrink-0 flex flex-col relative h-full" style={{ background: 'var(--background)' }}>
              <div className="px-6 py-5 flex flex-col gap-4" style={{ borderBottom: '0.5px solid var(--border)' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 510, letterSpacing: '-0.288px', color: 'var(--foreground)' }}>
                  Blocked Time
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>
                  {format(new Date(appointment.startsAt), "EEE d MMM")} • {format(new Date(appointment.startsAt), "h:mma").toLowerCase()}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
                <h3 className="mb-4" style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>Details</h3>
                <div className="p-4 flex flex-col gap-2" style={{ background: 'var(--adu-surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '15px', fontWeight: 510, color: 'var(--foreground)' }}>
                    {appointment.notes?.replace("BLOCKED: ", "") || "Break"}
                  </p>
                  <p style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>{appointment.estimatedDurationMinutes} minutes</p>
                  <p style={{ fontSize: '13px', color: 'var(--adu-text-muted)' }}>Staff: {appointment.primaryStaff?.fullName}</p>
                </div>
              </div>
              <div className="p-6" style={{ borderTop: '0.5px solid var(--border)' }}>
                <button
                  onClick={() => setCancelOpen(true)}
                  className="w-full h-9 flex items-center justify-center text-[14px] font-medium transition-colors"
                  style={{ borderRadius: '9999px', background: 'var(--surface)', color: 'var(--adu-critical)', border: '1px solid var(--surface)' }}
                >
                  Remove Block
                </button>
              </div>
            </div>
          ) : appointment.status === "completed" ? (
            /* Receipt Mode */
            <>
              <div className="w-[320px] shrink-0 h-full flex flex-col border-r" style={{ borderColor: 'var(--border)', background: 'var(--background)' }}>
                <ClientDetailPanel customer={appointment.customer} isReceiptMode={true} />
              </div>
              <div className="w-[420px] shrink-0 h-full">
                <ServiceDetailPanel 
                  appointment={appointment}
                onClose={() => onOpenChange(false)}
                isReceiptMode={true}
                onCheckout={() => {}}
                onAction={(action) => {
                  if (action === "rebook") {
                    onOpenChange(false)
                    if (onRebook) onRebook(appointment)
                  }
                }}
                onAddService={() => {}}
                />
              </div>
            </>
          ) : (
            /* ─── ACTIVE APPOINTMENT: Left Context Panel + Right Workspace ─── */
            <>
              {/* Left Panel (Dynamic Width) — Client Context or Selection */}
              <div 
                className={`shrink-0 h-full flex flex-col border-r transition-[width] duration-300 ease-in-out overflow-hidden ${!hasCustomer && !isSelectingClient ? 'w-[160px]' : 'w-[320px]'}`} 
                style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
              >
                {!hasCustomer ? (
                  <ClientSelectionPanel
                    customers={customerList}
                    selectedCustomer={appointment.customer as any}
                    isSelecting={isSelectingClient}
                    setIsSelecting={setIsSelectingClient}
                    onSelectCustomer={(client) => {
                      if (client) {
                        toast.success(`${client.fullName} selected`)
                        onUpdate({ ...appointment, customer: client })
                      }
                      setRightPanel("catalog")
                    }}
                  />
                ) : (
                  <ClientDetailPanel 
                    customer={appointment.customer} 
                    onClearClient={() => {
                      onUpdate({ ...appointment, customer: undefined })
                    }}
                  />
                )}
              </div>

              {/* Right Panel (Fixed Width) — Catalog or Summary */}
              <div className="w-[420px] shrink-0 flex flex-col h-full min-w-0 bg-background">
                {rightPanel === "catalog" ? (
                  <ServiceSelectionPanel
                    services={serviceCatalog}
                    onAddService={handleAddServiceFromCatalog}
                    showBack={hasServices || draftServices.length > 0}
                    onBack={() => setRightPanel("summary")}
                    title={hasServices || draftServices.length > 0 ? "Add a service" : "Select a service"}
                  />
                ) : (
                /* Summary View — shows services, totals, actions */
                <ServiceDetailPanel 
                  appointment={appointment}
                  onClose={() => onOpenChange(false)}
                  onCheckout={() => {
                    if (onCheckout) onCheckout(appointment)
                  }}
                  onAction={(action) => {
                    if (action === "reschedule") {
                      onOpenChange(false)
                      if (onReschedule) onReschedule(appointment)
                    }
                    if (action === "rebook") {
                      onOpenChange(false)
                      if (onRebook) onRebook(appointment)
                    }
                    if (action === "cancel") setCancelOpen(true)
                    if (action === "no-show") setNoShowOpen(true)
                    if (action === "note") setNoteOpen(true)
                    
                    if (action === "express-booking") {
                      handleAction(async () => {
                        const res = await generateExpressBookingLinkAction(appointment.id)
                        if (res.success && res.data) {
                          toast.success("Express Booking link generated!", {
                            action: {
                              label: "Open Link",
                              onClick: () => window.open(res.data.link, "_blank")
                            }
                          })
                          navigator.clipboard.writeText(window.location.origin + res.data.link)
                        }
                        return res
                      })
                    }

                    // Status dropdown actions
                    if (action.startsWith("status:")) {
                      const newStatus = action.replace("status:", "")
                      if (newStatus === "completed") {
                        toast.warning("Status will automatically change to Paid once checkout and payment are completed.", { duration: 7000 })
                        return
                      }
                      if (newStatus === "cancelled") { setCancelOpen(true); return }
                      if (newStatus === "no_show") { setNoShowOpen(true); return }
                      handleAction(() => updateAppointmentStatusAction(appointment.id, newStatus))
                    }
                  }}
                  onAddService={() => setRightPanel("catalog")}
                />
              )}
              </div>
            </>
          )}
        </div>
      </SheetContent>

      <DestructiveActionDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Appointment?"
        impact={`This will cancel ${appointment.customer?.fullName}'s appointment. It will free up time on the schedule but may impact guest relationship.`}
        actionLabel="Cancel Appointment"
        isProcessing={acting}
        onConfirm={() => {
          setCancelOpen(false)
          handleAction(() => cancelAppointmentAction(appointment.id, {}))
        }}
      />

      <DestructiveActionDialog
        open={noShowOpen}
        onOpenChange={setNoShowOpen}
        title="Mark as No Show?"
        impact={`This will mark ${appointment.customer?.fullName} as a No Show. This impacts their reliability score and may trigger cancellation fees.`}
        actionLabel="Mark No Show"
        isProcessing={acting}
        onConfirm={() => {
          setNoShowOpen(false)
          handleAction(() => noShowAppointmentAction(appointment.id))
        }}
      />
      
      {noteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md mx-4 p-6" style={{ background: 'var(--adu-surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <h2 className="mb-4" style={{ fontSize: '17px', fontWeight: 510, color: 'var(--foreground)' }}>Add Note</h2>
            <textarea
              className="w-full min-h-[120px] p-3 mb-4 outline-none"
              style={{ 
                background: 'color-mix(in srgb, var(--adu-tint) 2%, transparent)', 
                border: '1px solid color-mix(in srgb, var(--adu-tint) 8%, transparent)', 
                borderRadius: '6px', 
                color: 'var(--foreground)', 
                fontSize: '14px' 
              }}
              placeholder="Type your note here..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => { setNoteOpen(false); setNewNote("") }} 
                disabled={addingNote}
                className="h-9 px-4 text-[13px] font-medium transition-colors hover:opacity-80"
                style={{ borderRadius: '9999px', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              >
                Cancel
              </button>
              <button
                disabled={addingNote || !newNote.trim()}
                onClick={async () => {
                  setAddingNote(true)
                  const res = await addServiceNoteAction(appointment.id, newNote)
                  setAddingNote(false)
                  if (res.success) {
                    toast.success("Note added")
                    setNoteOpen(false)
                    setNewNote("")
                    const rd = res.data as { appointment?: unknown } | unknown
                    const updatedAppt = rd && typeof rd === 'object' && 'appointment' in rd ? (rd as { appointment: unknown }).appointment : rd
                    onUpdate(updatedAppt)
                  } else {
                    toast.error((res as { error?: { message?: string } }).error?.message || "Failed to add note")
                  }
                }}
                className="h-9 px-4 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-40"
                style={{ borderRadius: '9999px', background: 'var(--foreground)', color: 'var(--adu-text-inverse)', fontWeight: 510 }}
              >
                {addingNote ? <Loader2 className="w-3 h-3 animate-spin mr-1 inline" /> : null}
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}
