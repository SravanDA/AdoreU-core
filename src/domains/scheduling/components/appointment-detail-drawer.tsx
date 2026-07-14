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
import { getCustomerProfileAction } from "@/domains/guest/actions/customer.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { getAppointmentMediaAction, uploadSessionMediaAction } from "../actions/media.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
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

const STATUS_CONFIG: Record<string, { dot: string; label: string; next?: { label: string; color: string; bg: string; action: string } }> = {
  booked: { dot: "bg-adu-sky", label: "Booked", next: { label: "Check In", color: "text-adu-text", bg: "bg-adu-mint", action: "checkin" } },
  confirmed: { dot: "bg-adu-periwinkle", label: "Confirmed", next: { label: "Check In", color: "text-adu-text", bg: "bg-adu-mint", action: "checkin" } },
  checked_in: { dot: "bg-adu-mint", label: "Checked In", next: { label: "Start Service", color: "text-adu-text", bg: "bg-adu-lavender", action: "start" } },
  in_service: { dot: "bg-adu-lavender", label: "In Service", next: { label: "Complete", color: "text-adu-text", bg: "bg-adu-positive", action: "complete" } },
  completed: { dot: "bg-adu-positive", label: "Done", next: { label: "Checkout & Pay", color: "text-adu-text-inverse", bg: "bg-adu-positive", action: "checkout" } },
  cancelled: { dot: "bg-adu-critical", label: "Cancelled" },
  no_show: { dot: "bg-adu-warning", label: "No Show" },
}

export function AppointmentDetailDrawer({ open, onOpenChange, appointment, onUpdate, onCheckout, onRebook, onReschedule }: Props) {
  const [tab, setTab] = useState<"overview" | "edit" | "notes" | "photos">("overview")
  const [acting, setActing] = useState(false)
  const [context, setContext] = useState<any>(null)
  const [loadingContext, setLoadingContext] = useState(false)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [noShowOpen, setNoShowOpen] = useState(false)
  
  // Add Service State
  const [isAddingService, setIsAddingService] = useState(false)
  const [draftServices, setDraftServices] = useState<SelectedService[]>([])
  const [isSavingServices, setIsSavingServices] = useState(false)
  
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
  
  const config = appointment ? (STATUS_CONFIG[appointment.status] || STATUS_CONFIG.booked) : STATUS_CONFIG.booked
  const services = appointment ? appointment.appointmentServices || [] : []
  const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0)

  useEffect(() => {
    if (open) {
      setTab("overview")
      listTeamMembersAction({}).then(res => res.success && res.data && setStaffList(res.data))
      listServicesAction({}).then(res => res.success && res.data && setServiceCatalog(res.data.services || []))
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
        if (res.success && res.data) setMedia(res.data as any[])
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
        estimatedDurationMinutes: Number(editDuration),
        overrideConflict: true // We already validated in the frontend
      })
      
      if (!updateRes.success) {
        throw new Error((updateRes as any).error || "Failed to update appointment")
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
        className="w-full sm:max-w-[760px] flex flex-row gap-0 h-full outline-none bg-adu-background p-0"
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
        ) : isAddingService ? (
            <ServiceSelectionPanel 
              services={serviceCatalog}
              selectedServices={draftServices}
              selectedCustomer={appointment.customer as any}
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
                const res = await updateAppointmentServicesAction(appointment.id, input as any)
                setIsSavingServices(false)
                if (res.success) {
                  toast.success("Services updated")
                  setIsAddingService(false)
                  onUpdate((res as any).data?.appointment || (res as any).data)
                } else {
                  toast.error((res as any).error?.message || "Failed to update services")
                }
              }}
              onCheckout={async () => {
                setIsSavingServices(true)
                const input = draftServices.map((s, idx) => ({
                  serviceId: s.serviceId,
                  durationMinutes: s.durationMinutes,
                  price: Number(s.price),
                  staffId: s.staffId,
                  sortOrder: idx
                }))
                const res = await updateAppointmentServicesAction(appointment.id, input as any)
                setIsSavingServices(false)
                if (res.success) {
                  setIsAddingService(false)
                  const updatedAppt = (res as any).data?.appointment || (res as any).data
                  onUpdate(updatedAppt)
                  if (onCheckout) onCheckout(updatedAppt)
                } else {
                  toast.error((res as any).error?.message || "Failed to update services")
                }
              }}
            />
          ) : (
            <>
              <ClientDetailPanel customer={appointment.customer} />
              <ServiceDetailPanel 
                appointment={appointment}
                onClose={() => onOpenChange(false)}
              onCheckout={() => {
                onOpenChange(false)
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
                
                // Pending Features
                if (action === "note") toast.info("Notes feature coming soon.")
                if (action === "form") toast.info("Forms feature coming soon.")
                if (action === "activity") toast.info("Activity log coming soon.")
                if (action === "repeat") toast.info("Recurring appointments coming soon.")
                if (action === "group") toast.info("Group appointments coming soon.")
                if (action === "checkin") handleAction(() => checkInAppointmentAction(appointment.id))
                if (action === "start") handleAction(() => startServiceAction(appointment.id))
                // Status dropdown actions
                if (action.startsWith("status:")) {
                  const newStatus = action.replace("status:", "")
                  
                  // Handle complete specifically due to handoff
                  if (newStatus === "completed") {
                    handleAction(async () => {
                      const res = await completeAppointmentAction(appointment.id)
                      if (res.success) {
                        onOpenChange(false)
                        const updatedAppt = res.data?.appointment ? res.data.appointment : res.data
                        if (onCheckout) onCheckout({ ...appointment, ...updatedAppt, status: "completed" })
                      }
                      return res
                    })
                    return
                  }
                  
                  // Handle popups
                  if (newStatus === "cancelled") { setCancelOpen(true); return }
                  if (newStatus === "no_show") { setNoShowOpen(true); return }

                  // All other status overrides (booked, confirmed, checked_in, in_service)
                  handleAction(() => updateAppointmentStatusAction(appointment.id, newStatus))
                }
                
                // Complete actions (bottom button)
                if (action === "complete") {
                  handleAction(async () => {
                    const res = await completeAppointmentAction(appointment.id)
                    if (res.success) {
                      // Seamlessly proceed to checkout on success
                      onOpenChange(false)
                      const updatedAppt = res.data?.appointment ? res.data.appointment : res.data
                      if (onCheckout) {
                        onCheckout({ ...appointment, ...updatedAppt, status: "completed" })
                      }
                    }
                    return res
                  })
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
                  listServicesAction({}).then(res => res.success && res.data && setServiceCatalog(res.data as any))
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
    </Sheet>
  )
}

function TimelineItem({ label, time }: { label: string; time: string | Date }) {
  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-adu-background bg-adu-surface0 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-adu-surface p-3 rounded-[20px] border border-adu-border">
        <div className="flex items-center justify-between">
          <span className="text-caption text-adu-text font-medium">{label}</span>
          <span className="text-micro text-adu-text-muted">{format(new Date(time), "h:mm a")}</span>
        </div>
      </div>
    </div>
  )
}
