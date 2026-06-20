"use client"

import { useState, useEffect } from "react"
import { format, addDays, setHours, setMinutes } from "date-fns"
import {
  confirmAppointmentAction,
  checkInAppointmentAction,
  startServiceAction,
  completeAppointmentAction,
  cancelAppointmentAction,
  rescheduleAppointmentAction,
  noShowAppointmentAction,
  addServiceNoteAction,
  updateAppointmentAction,
  updateAppointmentServicesAction,
  validateAppointmentChangesAction
} from "../actions/appointment.actions"
import { getCustomerProfileAction } from "@/domains/customers/actions/customer.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { listServicesAction } from "@/domains/services/actions/service.actions"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ActionButton } from "@/components/ui/action-button"
import { Phone, MessageCircle, ShoppingBag, CreditCard, Clock, User, Scissors } from "lucide-react"
import type { AppointmentDetail } from "../types/appointment.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: AppointmentDetail | null
  onUpdate: () => void
  onCheckout?: (appointment: AppointmentDetail) => void
}

const STATUS_CONFIG: Record<string, { dot: string; label: string; next?: { label: string; color: string; bg: string; action: string } }> = {
  booked: { dot: "bg-adu-sky", label: "Booked", next: { label: "Check In", color: "text-white", bg: "bg-adu-mint", action: "checkin" } },
  confirmed: { dot: "bg-adu-periwinkle", label: "Confirmed", next: { label: "Check In", color: "text-white", bg: "bg-adu-mint", action: "checkin" } },
  checked_in: { dot: "bg-adu-mint", label: "Checked In", next: { label: "Start Service", color: "text-white", bg: "bg-adu-lavender", action: "start" } },
  in_service: { dot: "bg-adu-lavender", label: "In Service", next: { label: "Complete", color: "text-white", bg: "bg-adu-positive", action: "complete" } },
  completed: { dot: "bg-adu-positive", label: "Done", next: { label: "Checkout & Pay", color: "text-adu-text-inverse", bg: "bg-adu-positive", action: "checkout" } },
  cancelled: { dot: "bg-adu-critical", label: "Cancelled" },
  no_show: { dot: "bg-adu-warning", label: "No Show" },
}

export function AppointmentDetailDrawer({ open, onOpenChange, appointment, onUpdate, onCheckout }: Props) {
  const [tab, setTab] = useState<"overview" | "edit" | "notes">("overview")
  const [acting, setActing] = useState(false)
  const [context, setContext] = useState<any>(null)
  const [loadingContext, setLoadingContext] = useState(false)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  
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
  
  const config = appointment ? (STATUS_CONFIG[appointment.status] || STATUS_CONFIG.booked) : STATUS_CONFIG.booked
  const services = appointment ? appointment.appointmentServices || [] : []
  const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0)

  useEffect(() => {
    if (open) {
      setTab("overview")
      listTeamMembersAction({}).then(res => res.success && setStaffList(res.data))
      listServicesAction({}).then(res => res.success && setServiceCatalog(res.data))
    }
  }, [open])

  useEffect(() => {
    if (open && appointment) {
      setLoadingContext(true)
      if (appointment.customer?.id) {
        getCustomerProfileAction(appointment.customer.id).then(res => {
          if (res.success) setContext(res.data)
          setLoadingContext(false)
        })
      } else {
        setContext(null)
        setLoadingContext(false)
      }
      
      // Initialize Edit Form
      const d = new Date(appointment.startsAt)
      setEditDate(d.toISOString().split("T")[0])
      setEditTime(`${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`)
      setEditStaffId(appointment.primaryStaff.id)
      setEditDuration(appointment.estimatedDurationMinutes.toString())
      setEditServices([...services])
    } else {
      setContext(null)
    }
  }, [open, appointment])

  async function handleAction(action: () => Promise<unknown>) {
    setActing(true)
    try {
      await action()
      onUpdate()
    } finally {
      setActing(false)
    }
  }

  async function handleNext() {
    if (!config.next || !appointment) return
    switch (config.next.action) {
      case "checkin": return handleAction(() => checkInAppointmentAction(appointment.id))
      case "start": return handleAction(() => startServiceAction(appointment.id))
      case "complete": return handleAction(async () => {
        await completeAppointmentAction(appointment.id)
        if (onCheckout) {
          onOpenChange(false)
          onCheckout({ ...appointment, status: "completed" })
        }
      })
      case "checkout":
        if (onCheckout) {
          onOpenChange(false)
          onCheckout(appointment)
        }
        return
    }
  }

  async function handleAddNote() {
    if (!newNote.trim()) return
    setAddingNote(true)
    try {
      await addServiceNoteAction(appointment!.id, newNote)
      setNewNote("")
      onUpdate()
    } finally {
      setAddingNote(false)
    }
  }

  async function handleSaveEdits(overrideConflict: boolean = false) {
    if (!appointment) return
    setActing(true)
    try {
      const [h, m] = editTime.split(":").map(Number)
      const newStartsAt = new Date(editDate)
      newStartsAt.setHours(h, m, 0, 0)
      
      const mappedServices = editServices.map((s, i) => ({
        serviceId: s.serviceId || s.service?.id || s.id, // handle old vs new
        durationMinutes: s.durationMinutes,
        price: s.price,
        staffId: s.staff?.staff?.id || s.staffId || editStaffId,
        sortOrder: i
      }))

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

      await updateAppointmentAction(appointment.id, {
        startsAt: newStartsAt,
        primaryStaffId: editStaffId,
        estimatedDurationMinutes: Number(editDuration),
        overrideConflict
      })
      
      await updateAppointmentServicesAction(appointment.id, mappedServices, overrideConflict)
      
      setTab("overview")
      onUpdate()
    } finally {
      setActing(false)
    }
  }

  if (!appointment) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="bg-adu-background border-l border-adu-border w-[600px] max-w-[90vw] p-0 flex flex-col"
      >
        <div className="p-6 pb-0 shrink-0">
          {/* Header */}
          <SheetHeader className="space-y-0 p-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${config.dot}`} />
                <span className="text-[11px] text-adu-text-muted">{config.label}</span>
              </div>
            </div>
            <SheetTitle className="text-[1.5rem] font-semibold text-white tracking-tight">
              {appointment.customer?.fullName ?? "Blocked Time"}
            </SheetTitle>
            {appointment.customer?.isVip && (
              <span className="inline-block text-[8px] font-bold text-adu-rose bg-adu-rose/10 px-2 py-0.5 rounded-none tracking-wider w-fit mt-1">VIP</span>
            )}
          </SheetHeader>

          {/* Customer Actions */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <a href={`tel:${appointment.customer?.phone}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] rounded-none text-[12px] text-white transition-colors">
              <Phone className="w-3 h-3" /> Call
            </a>
            <a href={`https://wa.me/${appointment.customer?.phone?.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 rounded-none text-[12px] transition-colors">
              <MessageCircle className="w-3 h-3" /> WhatsApp
            </a>
            <button onClick={() => {}} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.04] hover:bg-white/[0.08] rounded-none text-[12px] text-white transition-colors">
              <User className="w-3 h-3" /> Profile
            </button>
            <button onClick={() => { if(onCheckout) { onOpenChange(false); onCheckout(appointment) } }} className="flex items-center gap-1.5 px-3 py-1.5 bg-adu-periwinkle/10 text-adu-periwinkle hover:bg-adu-periwinkle/20 rounded-none text-[12px] transition-colors ml-auto">
              <CreditCard className="w-3 h-3" /> Checkout
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-6 border-b border-white/[0.06] mt-6">
            <button onClick={() => setTab("overview")} className={`pb-3 text-[13px] font-medium transition-colors border-b-2 ${tab === "overview" ? "border-white text-white" : "border-transparent text-white/50 hover:text-white"}`}>Overview</button>
            <button onClick={() => setTab("edit")} className={`pb-3 text-[13px] font-medium transition-colors border-b-2 ${tab === "edit" ? "border-white text-white" : "border-transparent text-white/50 hover:text-white"}`}>Edit & Services</button>
            <button onClick={() => setTab("notes")} className={`pb-3 text-[13px] font-medium transition-colors border-b-2 ${tab === "notes" ? "border-white text-white" : "border-transparent text-white/50 hover:text-white"}`}>Notes & Timeline</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === "overview" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Time */}
              <div className="bg-adu-surface rounded-none px-4 py-3 border border-white/[0.02]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[14px] font-medium text-white flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-adu-text-muted" />
                      {format(new Date(appointment.startsAt), "EEEE, MMM d")}
                    </p>
                    <p className="text-[13px] text-adu-text-secondary mt-1 pl-5.5">
                      {format(new Date(appointment.startsAt), "h:mm a")}
                      {appointment.endsAt && ` – ${format(new Date(appointment.endsAt), "h:mm a")}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] text-adu-text-muted">{appointment.estimatedDurationMinutes} min</p>
                  </div>
                </div>
              </div>

              {/* Services */}
              <div>
                <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-3">Services</p>
                <div className="space-y-2">
                  {services.map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                      <div className="flex items-start gap-3">
                        <Scissors className="w-4 h-4 text-white/30 mt-0.5" />
                        <div>
                          <p className="text-[14px] text-white">{s.service.name}</p>
                          <p className="text-[11px] text-adu-text-muted mt-0.5">
                            {s.durationMinutes} min · with {appointment.primaryStaff.fullName.split(" ")[0]}
                          </p>
                        </div>
                      </div>
                      <p className="text-[14px] font-medium text-white">₹{Number(s.price).toLocaleString("en-IN")}</p>
                    </div>
                  ))}
                </div>
                {services.length > 0 && (
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.06]">
                    <p className="text-[13px] text-adu-text-secondary">Total Estimate</p>
                    <p className="text-[16px] font-semibold text-white">₹{totalPrice.toLocaleString("en-IN")}</p>
                  </div>
                )}
              </div>

              {/* Context Sections */}
              {loadingContext ? (
                <div className="flex justify-center py-4">
                  <div className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
                </div>
              ) : context ? (
                <div className="space-y-4 pt-4 border-t border-white/[0.04]">
                  {/* Preferences / Medical */}
                  {context.memories?.filter((m: any) => ["medical", "allergy", "behavioral"].includes(m.category)).length > 0 && (
                    <div>
                      <p className="text-[11px] text-adu-warning uppercase tracking-wider mb-2">Important Alerts</p>
                      <div className="space-y-1.5">
                        {context.memories.filter((m: any) => ["medical", "allergy", "behavioral"].includes(m.category)).map((m: any) => (
                          <div key={m.id} className="bg-adu-warning/10 text-adu-warning text-[12px] px-3 py-2 rounded-none">
                            <span className="font-semibold uppercase text-[10px] mr-2">{m.category}:</span>
                            {m.content}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Service History */}
                  {context.visits?.length > 0 && (
                    <div>
                      <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-2">Recent Visits</p>
                      <div className="space-y-2">
                        {context.visits.slice(0, 2).map((v: any) => (
                          <div key={v.id} className="bg-adu-surface rounded-none px-4 py-3 border border-white/[0.02]">
                            <p className="text-[13px] text-white font-medium">{format(new Date(v.date), "MMM d, yyyy")}</p>
                            <p className="text-[12px] text-adu-text-secondary mt-1">{v.services.map((s: any) => s.name).join(", ")}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {tab === "edit" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 pb-20">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-[12px] text-adu-text-secondary mb-2 block">Date</Label>
                  <Input type="date" value={editDate} onChange={e => setEditDate(e.target.value)} className="bg-adu-surface border border-white/5 text-white h-11 rounded-none" />
                </div>
                <div>
                  <Label className="text-[12px] text-adu-text-secondary mb-2 block">Time</Label>
                  <Input type="time" value={editTime} onChange={e => setEditTime(e.target.value)} className="bg-adu-surface border border-white/5 text-white h-11 rounded-none" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-[12px] text-adu-text-secondary mb-2 block">Primary Staff</Label>
                  <Select value={editStaffId} onValueChange={(v) => { if (v) setEditStaffId(v) }}>
                    <SelectTrigger className="bg-adu-surface border border-white/5 text-white h-11 rounded-none"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-adu-surface border-white/10 text-white rounded-none">
                      {staffList.map(s => <SelectItem key={s.id} value={s.id}>{s.fullName}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[12px] text-adu-text-secondary mb-2 block">Total Duration (min)</Label>
                  <Input type="number" value={editDuration} onChange={e => setEditDuration(e.target.value)} className="bg-adu-surface border border-white/5 text-white h-11 rounded-none" />
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.06]">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-[12px] text-adu-text-secondary block">Manage Services</Label>
                  <Select onValueChange={(val) => {
                    const svc = serviceCatalog.find(s => s.id === val);
                    if (svc) {
                      setEditServices([...editServices, {
                        serviceId: svc.id,
                        service: { id: svc.id, name: svc.name },
                        durationMinutes: svc.durationMinutes,
                        price: svc.price,
                        staffId: editStaffId
                      }])
                      setEditDuration((prev) => (Number(prev) + svc.durationMinutes).toString())
                    }
                  }}>
                    <SelectTrigger className="w-[140px] h-8 bg-white/[0.05] border-0 text-white text-[12px] rounded-none"><SelectValue placeholder="+ Add Service" /></SelectTrigger>
                    <SelectContent className="bg-adu-surface border-white/10 text-white rounded-none">
                      {serviceCatalog.map(s => <SelectItem key={s.id} value={s.id}>{s.name} (₹{s.price})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  {editServices.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-adu-surface border border-white/5 rounded-none">
                      <div>
                        <p className="text-[13px] text-white font-medium">{s.service?.name || "Service"}</p>
                        <p className="text-[11px] text-white/50">{s.durationMinutes} min · ₹{s.price}</p>
                      </div>
                      <button onClick={() => {
                        const newS = [...editServices];
                        newS.splice(i, 1);
                        setEditServices(newS);
                        setEditDuration((prev) => Math.max(15, Number(prev) - s.durationMinutes).toString());
                      }} className="text-[11px] text-adu-critical hover:underline">Remove</button>
                    </div>
                  ))}
                  {editServices.length === 0 && (
                    <p className="text-[12px] text-white/40 text-center py-4 border border-dashed border-white/10 rounded-none">No services selected.</p>
                  )}
                </div>
              </div>
              
              <div className="pt-4">
                {validationState ? (
                  <div className="bg-adu-warning/10 border border-adu-warning/30 rounded-none p-4 space-y-4">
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
                                  setEditDate(dObj.toISOString().split("T")[0])
                                  setEditTime(`${dObj.getHours().toString().padStart(2, "0")}:${dObj.getMinutes().toString().padStart(2, "0")}`)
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
                                setEditStaffId(s.id)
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
                      <Button onClick={() => handleSaveEdits(true)} disabled={acting} className="flex-1 bg-adu-critical/20 hover:bg-adu-critical/30 text-adu-critical border border-adu-critical/30 h-10 rounded-none text-[12px]">Force Override</Button>
                    </div>
                  </div>
                ) : (
                  <ActionButton onClick={() => handleSaveEdits()} disabled={acting} className="w-full h-12 rounded-none bg-adu-periwinkle text-adu-background font-semibold text-[14px]">
                    Save Changes
                  </ActionButton>
                )}
              </div>
            </div>
          )}

          {tab === "notes" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Timeline */}
              <div>
                <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-4">Timeline</p>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-1.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                  {appointment.createdAt && (
                    <TimelineItem label="Booked" time={appointment.createdAt} />
                  )}
                  {appointment.checkedInAt && (
                    <TimelineItem label="Checked In" time={appointment.checkedInAt} />
                  )}
                  {appointment.serviceStartedAt && (
                    <TimelineItem label="Service Started" time={appointment.serviceStartedAt} />
                  )}
                  {appointment.completedAt && (
                    <TimelineItem label="Completed" time={appointment.completedAt} />
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-[11px] text-adu-text-muted uppercase tracking-wider mb-3">Service Notes</p>
                {appointment.serviceNotes && appointment.serviceNotes.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {appointment.serviceNotes.map((note) => (
                      <div key={note.id} className="bg-adu-surface rounded-none px-4 py-3 border border-white/[0.02]">
                        <p className="text-[13px] text-adu-text-secondary whitespace-pre-wrap">{note.content}</p>
                        <p className="text-[10px] text-adu-text-muted mt-2">
                          {format(new Date(note.createdAt), "MMM d, h:mm a")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a technical or service note..."
                    className="flex-1 bg-adu-surface border border-white/[0.04] rounded-none px-4 py-3 text-[13px] text-white resize-none min-h-[80px] placeholder:text-adu-text-muted outline-none focus:border-adu-periwinkle/50 transition-colors"
                  />
                  <Button
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || addingNote}
                    className="h-[40px] self-end bg-white/[0.06] hover:bg-white/[0.1] text-white border-0 px-6 rounded-none text-[12px] font-semibold"
                  >
                    Add Note
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-white/[0.06] bg-adu-background shrink-0 space-y-3">
          {config.next && (
            <ActionButton
              onClick={handleNext}
              disabled={acting}
              className={`w-full ${config.next.bg} ${config.next.color} rounded-none h-12 text-[14px] font-semibold hover:opacity-90 transition-opacity active:scale-[0.98]`}
            >
              {acting ? "Updating…" : config.next.label}
            </ActionButton>
          )}

          {!["completed", "cancelled", "no_show"].includes(appointment.status) && (
            <div className="flex gap-2">
              <Popover open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
                <PopoverTrigger render={<button className="flex-1 py-2.5 rounded-none text-[12px] text-adu-text-secondary bg-white/[0.04] hover:bg-white/[0.08] transition-colors font-medium active:scale-[0.98]" />}>
                  Reschedule
                </PopoverTrigger>
                <PopoverContent side="top" align="start" className="w-48 bg-adu-surface border-adu-border p-1">
                  <div className="flex flex-col">
                    <p className="text-[11px] text-adu-text-muted uppercase tracking-wider px-2 py-1.5 mb-1">Quick Reschedule</p>
                    <button onClick={() => handleAction(() => rescheduleAppointmentAction(appointment.id, { startsAt: setMinutes(setHours(new Date(), 16), 0) }))} className="text-left px-3 py-2 text-[13px] text-white hover:bg-white/[0.06] rounded-none transition-colors">
                      Later Today
                    </button>
                    <button onClick={() => handleAction(() => rescheduleAppointmentAction(appointment.id, { startsAt: addDays(new Date(appointment.startsAt), 1) }))} className="text-left px-3 py-2 text-[13px] text-white hover:bg-white/[0.06] rounded-none transition-colors">
                      Tomorrow
                    </button>
                  </div>
                </PopoverContent>
              </Popover>

              <button
                onClick={() => handleAction(() => cancelAppointmentAction(appointment.id, {}))}
                className="flex-1 py-2.5 rounded-none text-[12px] text-adu-critical bg-adu-critical/8 hover:bg-adu-critical/15 transition-colors font-medium active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(() => noShowAppointmentAction(appointment.id))}
                className="flex-1 py-2.5 rounded-none text-[12px] text-adu-warning bg-adu-warning/8 hover:bg-adu-warning/15 transition-colors font-medium active:scale-[0.98]"
              >
                No-Show
              </button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function TimelineItem({ label, time }: { label: string; time: string | Date }) {
  return (
    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
      <div className="flex items-center justify-center w-3 h-3 rounded-full border-2 border-adu-background bg-white/20 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2" />
      <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)] bg-adu-surface p-3 rounded-none border border-white/[0.02]">
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-white font-medium">{label}</span>
          <span className="text-[11px] text-white/40">{format(new Date(time), "h:mm a")}</span>
        </div>
      </div>
    </div>
  )
}
