"use client"

// AdoreU — Relationship Hub (One-Glance Profile)
// The evolved version of the Customer Profile. Narrative-driven, value-focused, Client 360.

import { useState, useEffect, useMemo } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { getCustomerProfileAction, updateCustomerAction, getCustomerTimelineAction } from "@/domains/guest/actions/customer.actions"
import { format } from "date-fns"
import { Star, AlertTriangle, Edit2, Coffee, Clock, Heart, Sparkles, MapPin, Hash, Scissors, Calendar, ShoppingBag } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: string | null
  onBook?: (data: { customerId: string, staffId?: string, date?: Date, serviceIds?: string[] }) => void
}

export function CustomerQuickPeekSheet({ open, onOpenChange, customerId, onBook }: Props) {
  const [profile, setProfile] = useState<any>(null)
  const [timelineData, setTimelineData] = useState<any>(null)
  const [rebookingOpp, setRebookingOpp] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    if (open && customerId) {
      setLoading(true)
      Promise.all([
        getCustomerProfileAction(customerId),
        getCustomerTimelineAction(customerId),
        import("@/domains/guest/actions/customer.actions").then(m => m.getRebookingOpportunityAction(customerId))
      ]).then(([profRes, tlRes, oppRes]) => {
        if (profRes.success) {
          setProfile(profRes.data)
          setEditName((profRes.data as any).fullName || "")
          setEditPhone((profRes.data as any).phone || "")
          setEditEmail((profRes.data as any).email || "")
        }
        if (tlRes.success) {
          setTimelineData(tlRes.data)
        }
        if (oppRes.success) {
          setRebookingOpp(oppRes.data)
        }
        setLoading(false)
      })
    } else {
      setProfile(null)
      setTimelineData(null)
    }
  }, [open, customerId])

  const timelineItems = useMemo(() => {
    if (!timelineData) return []
    const items: any[] = []
    
    timelineData.appointments?.forEach((a: any) => {
      items.push({ type: 'appointment', date: new Date(a.startsAt), data: a })
    })
    
    timelineData.memories?.forEach((m: any) => {
      items.push({ type: 'memory', date: new Date(m.createdAt), data: m })
    })
    
    timelineData.invoices?.forEach((inv: any) => {
      items.push({ type: 'invoice', date: new Date(inv.createdAt), data: inv })
    })
    
    return items.sort((a, b) => b.date.getTime() - a.date.getTime())
  }, [timelineData])

  async function handleEditSubmit() {
    if (!editName || !editPhone || !customerId) return
    setSavingEdit(true)
    const res = await updateCustomerAction(customerId, {
      fullName: editName,
      phone: editPhone,
      email: editEmail || undefined
    })
    setSavingEdit(false)
    if (res.success) {
      setEditOpen(false)
      const profRes = await getCustomerProfileAction(customerId)
      if (profRes.success) setProfile(profRes.data)
    }
  }

  const getSubtleContext = (p: any) => {
    if (!p) return ""
    const parts = []
    if (p.isVip) parts.push("VIP")
    else if (p.memberships && p.memberships.length > 0) parts.push("Member")
    else parts.push("Regular")
    parts.push(`${p.totalVisits} Visits`)
    return parts.join(" • ")
  }

  // Categories based on new MemoryCategory enum
  const formulas = profile?.memories?.filter((m: any) => m.category === "formula") || []
  const importantNotes = profile?.memories?.filter((m: any) => ["preference", "sensitivity", "allergy"].includes(m.category)) || []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-[500px] sm:max-w-[500px] h-full flex flex-col p-0 bg-adu-background/80 backdrop-blur-xl border-l border-adu-border/30 bg-clip-padding will-change-transform relative shadow-2xl">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 rounded-full border-2 border-adu-periwinkle/30 border-t-adu-periwinkle animate-spin" />
          </div>
        ) : profile ? (
          <>
            <SheetHeader className="px-8 pt-10 pb-6 border-b border-adu-border/30 bg-adu-surface/10">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-adu-surface to-adu-surface-hover flex items-center justify-center text-h4 font-medium text-adu-text-secondary border border-adu-border/50 shadow-inner">
                    {profile.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <SheetTitle className="text-[1.75rem] font-semibold text-adu-text tracking-tight flex items-center gap-2">
                        {profile.fullName}
                      </SheetTitle>
                      <Button 
                        onClick={() => setEditOpen(true)}
                        className="text-adu-text/30 hover:text-adu-text transition-colors bg-transparent hover:bg-adu-surface/50 h-8 w-8 p-0 rounded-full"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="flex flex-col gap-1 mt-2">
                      <p className="text-body text-adu-text-muted font-medium hover:text-adu-text transition-colors cursor-pointer flex items-center gap-2">
                        <Hash className="w-3.5 h-3.5 opacity-50" /> {profile.phone}
                      </p>
                      {profile.beveragePreference && (
                        <p className="text-caption text-adu-text-secondary flex items-center gap-2">
                          <Coffee className="w-3.5 h-3.5 opacity-50" /> {profile.beveragePreference}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags & Loyalty Ribbon */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {profile.isVip && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-adu-rose/10 border border-adu-rose/20 text-adu-rose rounded-full text-caption2 font-semibold uppercase tracking-wider">
                    <Star className="w-3 h-3 fill-current" /> VIP
                  </span>
                )}
                {profile.relationshipHealth === "critical" && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full text-caption2 font-semibold uppercase tracking-wider">
                    <AlertTriangle className="w-3 h-3" /> Churn Risk
                  </span>
                )}
                {profile.loyaltyMember && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-adu-periwinkle/10 border border-adu-periwinkle/20 text-adu-periwinkle rounded-full text-caption2 font-semibold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" /> {profile.loyaltyMember.currentPoints} Pts
                  </span>
                )}
                <span className="px-3 py-1 bg-adu-surface border border-adu-border/50 text-adu-text-secondary rounded-full text-caption2 font-semibold uppercase tracking-wider">
                  {profile.totalVisits} Visits
                </span>
              </div>
            </SheetHeader>

            <ScrollArea className="flex-1 px-8 py-6">
              <div className="space-y-8 pb-10">

                {/* Rebooking Intelligence Layer */}
                {rebookingOpp && (
                  <div>
                    <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-adu-periwinkle" /> Smart Rebooking
                    </h3>
                    <div className="bg-gradient-to-br from-adu-periwinkle/10 to-transparent border border-adu-periwinkle/30 rounded-[16px] p-4 relative overflow-hidden">
                      <div className="relative z-10">
                        <p className="text-sm font-medium text-adu-text mb-1">{rebookingOpp.contextSentence}</p>
                        <p className="text-xs text-adu-periwinkle mb-4">{rebookingOpp.actionSentence}</p>
                        
                        <Button 
                          onClick={() => {
                             if (onBook && profile) {
                               onBook({
                                 customerId: profile.id,
                                 staffId: rebookingOpp.prefillStaffId,
                                 date: rebookingOpp.recommendedDate ? new Date(rebookingOpp.recommendedDate) : undefined,
                                 serviceIds: rebookingOpp.prefillServiceIds
                               })
                               onOpenChange(false)
                             }
                          }}
                          className="w-full bg-adu-periwinkle text-[#0A0A0A] hover:bg-adu-periwinkle/90 font-medium h-10 rounded-[12px] shadow-[0_0_15px_rgba(179,166,255,0.3)] transition-all flex items-center justify-center gap-2"
                        >
                          <Calendar className="w-4 h-4" /> Book Suggested Date
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Formulas Section (Crucial for Salons) */}
                {formulas.length > 0 && (
                  <div>
                    <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Scissors className="w-3.5 h-3.5" /> Color & Service Formulas
                    </h3>
                    <div className="space-y-3">
                      {formulas.map((m: any) => (
                        <div key={m.id} className="rounded-[16px] p-4 bg-black/40 border border-adu-border shadow-inner font-mono text-sm text-adu-text-secondary">
                          <p className="mb-2 text-adu-text font-sans font-medium text-sm flex justify-between items-center">
                            <span>{format(new Date(m.createdAt), "MMM d, yyyy")}</span>
                            {m.isCritical && <span className="text-micro font-semibold bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full tracking-widest font-sans">CRITICAL</span>}
                          </p>
                          <div className="whitespace-pre-wrap leading-relaxed opacity-90">{m.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Important Notes */}
                {importantNotes.length > 0 && (
                  <div>
                    <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">
                      Client Preferences
                    </h3>
                    <div className="space-y-3">
                      {importantNotes.map((m: any) => (
                        <div key={m.id} className={`rounded-[16px] px-4 py-3 border backdrop-blur-sm ${ ["sensitivity", "allergy"].includes(m.category) ? "bg-red-500/5 border-red-500/20 text-red-200" : "bg-adu-surface/50 border-adu-border/50 text-adu-text" }`}>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[10px] uppercase tracking-wider font-semibold opacity-70">
                              {m.category}
                            </span>
                            {m.isCritical && <span className="text-[10px] font-semibold bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-full tracking-widest">ALERT</span>}
                          </div>
                          <p className="text-sm leading-relaxed">{m.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timeline Feed */}
                <div>
                  <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">
                    Activity Timeline
                  </h3>
                  <div className="relative space-y-6">
                    {/* The vertical line */}
                    <div className="absolute left-[11px] top-2 bottom-2 w-px bg-adu-border/50" />
                    
                    {timelineItems.length === 0 && (
                      <p className="text-sm text-adu-text-muted pl-8">No past activity recorded.</p>
                    )}

                    {timelineItems.map((item, idx) => {
                      if (item.type === 'appointment') {
                        const appt = item.data
                        return (
                          <div key={`appt-${appt.id}`} className="relative pl-8">
                            <div className="absolute left-[7px] top-1.5 w-2.5 h-2.5 rounded-full bg-adu-surface border-2 border-adu-border z-10" />
                            <div className="mb-1 flex items-baseline justify-between">
                              <p className="text-sm font-medium text-adu-text">{format(item.date, "MMMM d, yyyy")} • {format(item.date, "h:mm a")}</p>
                              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${appt.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-adu-surface text-adu-text-muted'}`}>
                                {appt.status.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-xs text-adu-text-secondary mb-2 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 opacity-50" /> Appointment with {appt.primaryStaff?.fullName || "Staff"}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {appt.appointmentServices?.map((asvc: any) => (
                                <span key={asvc.id} className="text-xs px-2.5 py-1 rounded-md bg-adu-surface/40 border border-adu-border/30 text-adu-text-secondary">
                                  {asvc.service?.name}
                                </span>
                              ))}
                            </div>
                            {appt.serviceNotes && appt.serviceNotes.length > 0 && (
                               <div className="mt-2 text-xs text-adu-text-muted bg-adu-surface/30 p-2 rounded-lg border border-adu-border/30 italic">
                                 "{appt.serviceNotes[0].content}"
                               </div>
                            )}
                          </div>
                        )
                      }
                      
                      if (item.type === 'invoice') {
                        const inv = item.data
                        return (
                          <div key={`inv-${inv.id}`} className="relative pl-8">
                            <div className="absolute left-[7px] top-1.5 w-2.5 h-2.5 rounded-full bg-adu-sky border-2 border-adu-sky/30 z-10" />
                            <div className="mb-1 flex items-baseline justify-between">
                              <p className="text-sm font-medium text-adu-text">{format(item.date, "MMMM d, yyyy")}</p>
                              <span className="text-sm font-semibold text-adu-text">
                                <CurrencyDisplay amount={Number(inv.totalAmount)} />
                              </span>
                            </div>
                            <p className="text-xs text-adu-text-secondary mb-2 flex items-center gap-1.5">
                              <ShoppingBag className="w-3.5 h-3.5 opacity-50" /> Purchase • {inv.invoiceNumber}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {inv.items?.map((invItem: any) => (
                                <span key={invItem.id} className="text-xs text-adu-text-secondary px-2 py-0.5 rounded bg-adu-surface/40 border border-adu-border/30">
                                  {invItem.quantity}x {invItem.itemName}
                                </span>
                              ))}
                            </div>
                          </div>
                        )
                      }

                      if (item.type === 'memory') {
                        const m = item.data
                        const isCritical = m.isCritical || ["sensitivity", "allergy"].includes(m.category)
                        return (
                          <div key={`mem-${m.id}`} className="relative pl-8">
                            <div className={`absolute left-[7px] top-1.5 w-2.5 h-2.5 rounded-full z-10 border-2 ${isCritical ? 'bg-red-500 border-red-500/30' : 'bg-adu-periwinkle border-adu-periwinkle/30'}`} />
                            <div className="mb-1 flex items-baseline justify-between">
                              <p className="text-sm font-medium text-adu-text">{format(item.date, "MMMM d, yyyy")}</p>
                            </div>
                            <p className={`text-xs mb-1 flex items-center gap-1.5 ${isCritical ? 'text-red-400' : 'text-adu-text-secondary'}`}>
                              {isCritical ? <AlertTriangle className="w-3.5 h-3.5" /> : <Edit2 className="w-3.5 h-3.5 opacity-50" />}
                              {m.category.toUpperCase()}
                            </p>
                            <div className={`text-sm leading-relaxed p-3 rounded-xl border ${isCritical ? 'bg-red-500/10 border-red-500/20 text-red-200' : 'bg-adu-surface/40 border-adu-border/30 text-adu-text-secondary'}`}>
                              {m.title}
                            </div>
                          </div>
                        )
                      }

                      return null
                    })}
                  </div>
                </div>

                {/* Asset Value Portfolio */}
                {((profile.memberships && profile.memberships.length > 0) || (profile.packages && profile.packages.length > 0)) && (
                  <div>
                    <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">
                      Active Programs
                    </h3>
                    <div className="space-y-3">
                      {/* Memberships */}
                      {profile.memberships?.map((m: any) => (
                        <div key={m.id} className="relative overflow-hidden bg-gradient-to-r from-adu-periwinkle/10 to-transparent border border-adu-periwinkle/20 rounded-[16px] p-4 group hover:border-adu-periwinkle/40 transition-colors">
                          <div className="relative z-10 flex justify-between items-start mb-1">
                            <div>
                              <p className="text-sm font-semibold text-adu-text tracking-tight mb-0.5">{m.Membership?.name || "Membership"} Member</p>
                              <p className="text-[11px] text-adu-periwinkle/80 font-medium uppercase tracking-wider">Renews {format(new Date(m.nextBillingDate), "MMM d")}</p>
                            </div>
                            <span className="bg-adu-periwinkle text-[#0A0A0A] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm">Active</span>
                          </div>
                        </div>
                      ))}

                      {/* Packages */}
                      {profile.packages?.map((p: any) => {
                        const total = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
                        const used = total - p.remainingSessions
                        return (
                          <div key={p.id} className="bg-adu-surface/30 backdrop-blur-sm border border-adu-border/50 rounded-[16px] p-4 hover:border-adu-border transition-colors">
                            <div className="flex justify-between items-start mb-3">
                              <p className="text-sm font-semibold text-adu-text tracking-tight">{p.package.name}</p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {Array.from({ length: total }).map((_, i) => (
                                <div key={i} className={`w-3 h-3 rounded-full border ${i < used ? 'bg-adu-sky/20 border-adu-sky text-adu-sky flex items-center justify-center shadow-[0_0_8px_rgba(56,189,248,0.3)]' : 'bg-transparent border-adu-border/50'}`}>
                                  {i < used && <div className="w-1.5 h-1.5 rounded-full bg-adu-sky" />}
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

              </div>
            </ScrollArea>
          </>
        ) : null}
        </div>
      </SheetContent>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-[20px] max-w-md shadow-2xl backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-adu-text">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-adu-surface/50 border-adu-border/50 h-11 text-adu-text rounded-[12px] focus:bg-adu-surface focus:border-adu-periwinkle/50 transition-colors"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Phone</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-adu-surface/50 border-adu-border/50 h-11 text-adu-text rounded-[12px] focus:bg-adu-surface focus:border-adu-periwinkle/50 transition-colors"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Email</Label>
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="bg-adu-surface/50 border-adu-border/50 h-11 text-adu-text rounded-[12px] focus:bg-adu-surface focus:border-adu-periwinkle/50 transition-colors"
              />
            </div>
            <Button variant="default" onClick={handleEditSubmit} 
              disabled={savingEdit || !editName || !editPhone}
              className="w-full font-medium rounded-[12px] h-11"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Sheet>
  )
}
