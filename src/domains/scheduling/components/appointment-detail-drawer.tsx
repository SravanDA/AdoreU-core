"use client"

import { useState, useEffect } from "react"
import { format, setMinutes, setHours, addDays } from "date-fns"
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
import { getAppointmentMediaAction, uploadSessionMediaAction } from "../actions/media.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listResourcesAction } from "../actions/resource.actions"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ActionButton } from "@/components/ui/action-button"
import { Sparkles, Calendar as CalendarIcon, Clock, CreditCard, Stethoscope, Camera, Tag as TagIcon, LayoutDashboard, CalendarRange, Phone, MessageCircle, ShoppingBag, User, Scissors, AlertTriangle, Loader2, X } from "lucide-react"
import { DestructiveActionDialog } from "@/components/ui/destructive-action-dialog"
import { toast } from "sonner"
import { ImageUpload } from "@/components/ui/image-upload"
import type { AppointmentDetail } from "../types/appointment.types"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { ClientDetailPanel } from "./appointment-detail/client-detail-panel"
import { ServiceDetailPanel } from "./appointment-detail/service-detail-panel"
import { ServiceSelectionPanel, type ServiceData, type SelectedService } from "./booking/service-selection-panel"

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
  booked: { dot: "bg-sky-400", label: "Booked" },
  confirmed: { dot: "bg-blue-500", label: "Confirmed" },
  checked_in: { dot: "bg-amber-500", label: "Arrived" },
  arrived: { dot: "bg-amber-500", label: "Arrived" },
  in_service: { dot: "bg-emerald-500", label: "Started" },
  started: { dot: "bg-emerald-500", label: "Started" },
  service_complete: { dot: "bg-violet-400", label: "Done" },
  checkout_pending: { dot: "bg-violet-400", label: "Done" },
  completed: { dot: "bg-violet-500", label: "Paid" },
  cancelled: { dot: "bg-rose-400", label: "Cancelled" },
  no_show: { dot: "bg-slate-400", label: "No Show" },
}

export function AppointmentDetailDrawer({ open, onOpenChange, appointment, onUpdate, onCheckout, onRebook, onReschedule }: Props) {
  const [tab, setTab] = useState<"overview" | "edit" | "notes" | "photos">("overview")
  const [acting, setActing] = useState(false)
  const [context, setContext] = useState<any>(null)
  const [loadingContext, setLoadingContext] = useState(false)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [noShowOpen, setNoShowOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  
  // Add Service State
  const [isAddingService, setIsAddingService] = useState(false)
  const [draftServices, setDraftServices] = useState<SelectedService[]>([])
  const [isSavingServices, setIsSavingServices] = useState(false)
  
  // Receipt Mode State
  const [isReceiptMode, setIsReceiptMode] = useState(false)
  
  // Note Form
  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)

  // Edit Form State
  const [editDate, setEditDate] = useState("")
  const [editTime, setEditTime] = useState("")
  const [editStaffId, setEditStaffId] = useState("")
  const [editDuration, setEditDuration] = useState("")
  const [editServices, setEditServices] = useState<any[]>([])
  
  // Conflict Resolution State
  const [validationState, setValidationState] = useState<{
    valid: boolean
    conflicts: any[]
    suggestedSlots: Date[]
    availableStaff: any[]
  } | null>(null)
  
  // Catalogs
  const [staffList, setStaffList] = useState<any[]>([])
  const [serviceCatalog, setServiceCatalog] = useState<any[]>([])
  const [media, setMedia] = useState<any[]>([])
  const [uploadingMedia, setUploadingMedia] = useState(false)
  const [resourceList, setResourceList] = useState<any[]>([])
  const [editResourceId, setEditResourceId] = useState<string | null>(null)
  
  const config = appointment ? (STATUS_CONFIG[appointment.status] || STATUS_CONFIG.booked) : STATUS_CONFIG.booked
  const services = appointment ? appointment.appointmentServices || [] : []
  const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0)

  useEffect(() => {
    if (open) {
      setTab("overview")
      setIsReceiptMode(false)
      listTeamMembersAction({}).then(res => res.success && res.data && setStaffList(res.data))
      listServicesAction({}).then(res => res.success && res.data && setServiceCatalog(res.data.services || []))
      listResourcesAction().then(res => res.success && res.data && setResourceList(Array.isArray(res.data) ? res.data : []))
    }
  }, [open])

  useEffect(() => {
    if (open && appointment?.customer?.id) {
      setLoadingContext(true)
      getCustomerProfileAction(appointment.customer.id).then(res => {
        if (res.success) setContext(res.data)
      }).finally(() => setLoadingContext(false))
    } else {
      setContext(null)
    }
  }, [open, appointment])

  useEffect(() => {
    if (open && appointment) {
      getAppointmentMediaAction(appointment.id).then(res => {
        if (res.success && res.data) setMedia(res.data as unknown as Record<string, unknown>[])
      })
    }
  }, [open, appointment])

  useEffect(() => {
    if (appointment) {
      const d = new Date(appointment.startsAt)
      setEditDate(format(d, "yyyy-MM-dd"))
      setEditTime(format(d, "HH:mm"))
      setEditStaffId(appointment.primaryStaffId)
      setEditDuration(appointment.estimatedDurationMinutes.toString())
      setEditServices(appointment.appointmentServices.map(s => ({ ...s, id: s.serviceId })))
      setEditResourceId(appointment.resourceId || null)
    }
  }, [appointment])

  const handleAction = async (actionFn: () => Promise<any>) => {
    setActing(true)
    const res = await actionFn()
    setActing(false)
    if (res.success) {
      const updatedAppt = res.data?.appointment ? res.data.appointment : res.data
      // Merge with the existing rich appointment so we don't lose relations (customer, services, etc)
      onUpdate({ ...appointment, ...updatedAppt })
    } else {
      toast.error(res.error || "Action failed")
    }
  }

  const handleUpdateAppointment = async (overrideConflict = false) => {
    if (!appointment) return
    setActing(true)
    try {
      const [hours, minutes] = editTime.split(":")
      let newStartsAt = new Date(editDate)
      newStartsAt = setHours(setMinutes(newStartsAt, parseInt(minutes)), parseInt(hours))
      
      const mappedServices = editServices.map((s, i) => {
        const oldStaff = appointment.appointmentServices.find(os => os.serviceId === s.id)?.staff
        const oldStaffId = oldStaff && oldStaff.length > 0 ? oldStaff[0].staffId : undefined
        return {
          serviceId: s.id || s.serviceId,
          durationMinutes: s.durationMinutes,
          price: s.price,
          staffId: s.staffId || oldStaffId || editStaffId,
          sortOrder: i
        }
      })

      if (!overrideConflict) {
        const newDuration = mappedServices.reduce((sum, s) => sum + s.durationMinutes, 0)
        const newEndsAt = new Date(newStartsAt.getTime() + newDuration * 60 * 1000)
        
        const valRes = await validateAppointmentChangesAction({
          startsAt: newStartsAt,
          endsAt: newEndsAt,
          primaryStaffId: editStaffId,
          services: mappedServices,
          excludeAppointmentId: appointment.id
        })

        if (valRes.success && !valRes.data.valid) {
          setValidationState(valRes.data)
          return // Stop saving, UI will show conflict resolution
        }
      }
      
      setValidationState(null) // clear if override or valid

      const updateRes = await updateAppointmentAction(appointment.id, {
        startsAt: newStartsAt,
        primaryStaffId: editStaffId,
        resourceId: editResourceId,
        estimatedDurationMinutes: Number(editDuration),
        overrideConflict: true // We already validated in the frontend
      })
      
      if (!updateRes.success) {
        throw new Error((updateRes as { error?: string }).error || "Failed to update appointment")
      }
      
      await updateAppointmentServicesAction(appointment.id, mappedServices, true)
      
      const optimisticUpdate = {
        ...appointment,
        startsAt: newStartsAt.toISOString(),
        primaryStaff: staffList.find(s => s.id === editStaffId) || appointment.primaryStaff,
        estimatedDurationMinutes: Number(editDuration)
      }
      
      setTab("overview")
      onUpdate(optimisticUpdate)
    } finally {
      setActing(false)
    }
  }

  if (!appointment) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className={`w-full sm:max-w-[760px] flex flex-row gap-0 h-full outline-none bg-adu-background p-0 transition-all duration-300`}
      >
        {acting ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-adu-background">
            <Loader2 className="w-6 h-6 animate-spin text-adu-text-secondary" />
          </div>
        ) : appointment.type === "blocked" ? (
          <div className="flex-1 bg-adu-background flex flex-col relative h-full">
            <div className="p-6 pb-6 bg-adu-primary flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <h2 className="text-[28px] font-semibold text-adu-text tracking-tight flex items-center gap-2">
                    Blocked Time
                  </h2>
                  <p className="text-adu-text text-body mt-1">
                    {format(new Date(appointment.startsAt), "EEE d MMM")} • {format(new Date(appointment.startsAt), "h:mma").toLowerCase()}
                  </p>
                </div>
                <Button 
                  onClick={() => onOpenChange(false)}
                  className="w-10 h-10 rounded-full bg-adu-background/20 hover:bg-adu-background/40 flex items-center justify-center text-adu-text transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 hide-scrollbar">
              <h3 className="text-adu-text font-medium text-lg mb-4">Details</h3>
              <div className="bg-adu-surface rounded-xl p-4 border border-adu-border flex flex-col gap-2">
                <p className="text-adu-text text-subheading">{appointment.notes?.replace("BLOCKED: ", "") || "Break"}</p>
                <p className="text-adu-text-secondary text-caption">{appointment.estimatedDurationMinutes} minutes</p>
                <p className="text-adu-text-secondary text-caption">Staff: {appointment.primaryStaff?.fullName}</p>
              </div>
            </div>
            <div className="p-6 border-t border-adu-border bg-adu-background">
              <Button
                onClick={() => setCancelOpen(true)}
                className="w-full h-12 rounded-full bg-[#FF4B4B]/10 hover:bg-[#FF4B4B]/20 text-[#FF4B4B] flex items-center justify-center text-subheading font-semibold transition-colors"
              >
                Remove Block
              </Button>
            </div>
          </div>
        ) : isReceiptMode || appointment.status === "completed" ? (
          <>
            <ClientDetailPanel customer={appointment.customer} isReceiptMode={true} />
            <ServiceDetailPanel 
              appointment={appointment}
              resource={appointment.resource}
              resources={resourceList}
              selectedResourceId={editResourceId}
              onSelectResource={setEditResourceId}
              onClose={() => onOpenChange(false)}
              isReceiptMode={true}
              onCheckout={() => {}}
              onAction={() => {}}
              onAddService={() => {}}
            />
          </>
        ) : isAddingService ? (
            <ServiceSelectionPanel 
              services={serviceCatalog}
              selectedServices={draftServices}
              selectedCustomer={appointment.customer as unknown as { id: string; fullName: string; phone: string; email?: string; isVip: boolean; avatarUrl?: string; relationshipHealth: string }}
              baseStartTime={new Date(appointment.startsAt)}
              onAddService={(svc) => {
                setDraftServices(prev => [
                  ...prev,
                  {
                    id: Math.random().toString(36).substring(7),
                    serviceId: svc.id,
                    serviceName: svc.name,
                    staffId: appointment.primaryStaffId,
                    staffName: appointment.primaryStaff?.fullName || "Staff",
                    durationMinutes: svc.durationMinutes,
                    price: svc.price,
                    startTime: new Date(appointment.startsAt)
                  }
                ])
              }}
              onRemoveService={(id) => {
                setDraftServices(prev => prev.filter(s => s.id !== id))
              }}
              onClose={() => setIsAddingService(false)}
              onSave={async () => {
                setIsSavingServices(true)
                const input = draftServices.map((s, idx) => ({
                  serviceId: s.serviceId,
                  durationMinutes: s.durationMinutes,
                  price: Number(s.price),
                  staffId: s.staffId,
                  sortOrder: idx
                }))
                const res = await updateAppointmentServicesAction(appointment.id, input)
                setIsSavingServices(false)
                if (res.success) {
                  toast.success("Services updated")
                  setIsAddingService(false)
                  const r = res as { data?: { appointment?: unknown } | unknown };
                  onUpdate(r.data && typeof r.data === 'object' && 'appointment' in r.data ? r.data.appointment : r.data)
                } else {
                  toast.error((res as { error?: { message?: string } }).error?.message || "Failed to update services")
                }
              }}
              onCheckout={() => {
                if (onCheckout) {
                  onCheckout(appointment)
                }
              }}
            />
          ) : (
            <>
              <ClientDetailPanel customer={appointment.customer} />
              <ServiceDetailPanel 
                appointment={appointment}
                resource={appointment.resource}
                resources={resourceList}
                selectedResourceId={editResourceId}
                onSelectResource={setEditResourceId}
                onClose={() => onOpenChange(false)}
              onCheckout={() => {
                if (onCheckout) {
                  onCheckout(appointment)
                }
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
                
                // Pending Features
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
                      // Also copy to clipboard
                      navigator.clipboard.writeText(window.location.origin + res.data.link)
                    }
                    return res
                  })
                }

                // Status dropdown actions
                if (action.startsWith("status:")) {
                  const newStatus = action.replace("status:", "")
                  
                  // Handle manual completed selection
                  if (newStatus === "completed") {
                    toast.warning("Status will automatically change to Paid once checkout and payment are completed.", { duration: 7000 })
                    return
                  }
                  
                  // Handle popups
                  if (newStatus === "cancelled") { setCancelOpen(true); return }
                  if (newStatus === "no_show") { setNoShowOpen(true); return }

                  // All other status overrides
                  handleAction(() => updateAppointmentStatusAction(appointment.id, newStatus))
                }
                
                if (action === "status:cancelled") setCancelOpen(true)
                if (action === "status:no_show") setNoShowOpen(true)
              }}
              onAddService={() => {
                // Initialize draft services with existing appointment services
                setDraftServices(services.map(s => {
                  const staffRel = s.staff && s.staff[0];
                  return {
                    id: s.id,
                    serviceId: s.serviceId,
                    serviceName: s.service?.name || "Service",
                    staffId: staffRel ? staffRel.staffId : (appointment.primaryStaff?.id || "unknown"),
                    staffName: staffRel ? staffRel.staff?.fullName : (appointment.primaryStaff?.fullName || "Staff"),
                    durationMinutes: s.durationMinutes,
                    price: Number(s.price),
                    startTime: new Date(appointment.startsAt) // Simple mapping
                  };
                }))
                setIsAddingService(true)
                
                // Fetch catalog if empty
                if (serviceCatalog.length === 0) {
                  listServicesAction({}).then(res => res.success && res.data && setServiceCatalog(res.data as unknown as Record<string, unknown>[])!)
                }
              }}
            />
          </>
        )}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-adu-background p-6 rounded-2xl w-full max-w-md  border border-adu-border mx-4">
            <h2 className="text-xl font-semibold mb-4 text-adu-text">Add Note</h2>
            <textarea
              className="w-full min-h-[120px] p-3 rounded-xl border border-adu-border bg-adu-surface focus:outline-none focus:ring-1 focus:ring-adu-primary mb-4 text-adu-text"
              placeholder="Type your note here..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setNoteOpen(false); setNewNote("") }} disabled={addingNote}>Cancel</Button>
              <Button
                disabled={addingNote || !newNote.trim()}
                onClick={async () => {
                  setAddingNote(true)
                  const res = await addServiceNoteAction(appointment.id, newNote)
                  setAddingNote(false)
                  if (res.success) {
                    toast.success("Note added")
                    setNoteOpen(false)
                    setNewNote("")
                    const rd = res.data as { appointment?: unknown } | unknown;
                    const updatedAppt = rd && typeof rd === 'object' && 'appointment' in rd ? (rd as { appointment: unknown }).appointment : rd;
                    onUpdate(updatedAppt)
                  } else {
                    toast.error((res as { error?: { message?: string } }).error?.message || "Failed to add note")
                  }
                }}
              >
                {addingNote ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Note
              </Button>
            </div>
          </div>
        </div>
      )}
    </Sheet>
  )
}

function TimelineItem({ label, time }: { label: string; time: string | Date }) {
  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-adu-background bg-adu-surface0 text-slate-500  shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-adu-surface p-3 rounded-[20px] border border-adu-border">
        <div className="flex items-center justify-between">
          <span className="text-caption text-adu-text font-medium">{label}</span>
          <span className="text-micro text-adu-text-muted">{format(new Date(time), "h:mm a")}</span>
        </div>
      </div>
    </div>
  )
}
