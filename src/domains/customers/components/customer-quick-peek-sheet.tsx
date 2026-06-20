"use client"

// AdoreU — Relationship Hub (One-Glance Profile)
// The evolved version of the Customer Profile. Narrative-driven, value-focused.

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { getCustomerProfileAction, updateCustomerAction } from "@/domains/customers/actions/customer.actions"
import { format, differenceInDays } from "date-fns"
import { Star, Clock, AlertTriangle, Heart, Calendar, Edit2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: string | null
}

export function CustomerQuickPeekSheet({ open, onOpenChange, customerId }: Props) {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [editName, setEditName] = useState("")
  const [editPhone, setEditPhone] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    if (open && customerId) {
      setLoading(true)
      getCustomerProfileAction(customerId).then(res => {
        if (res.success) {
          setProfile(res.data)
          setEditName((res.data as any).customer?.fullName || "")
          setEditPhone((res.data as any).customer?.phone || "")
          setEditEmail((res.data as any).customer?.email || "")
        }
        setLoading(false)
      })
    } else {
      setProfile(null)
    }
  }, [open, customerId])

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
      // Refresh profile
      const profRes = await getCustomerProfileAction(customerId)
      if (profRes.success) setProfile(profRes.data)
    }
  }

  const getSubtleContext = (p: any) => {
    if (!p) return ""
    const parts = []
    
    if (p.customer.isVip) parts.push("VIP")
    else if (p.memberships.length > 0) parts.push("Member")
    else parts.push("Regular")
    
    parts.push(`${p.customer.totalVisits} Visits`)
    
    return parts.join(" • ")
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[500px] sm:max-w-[500px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col shadow-2xl">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 rounded-full border-2 border-adu-periwinkle/30 border-t-adu-periwinkle animate-spin" />
          </div>
        ) : profile ? (
          <>
            <SheetHeader className="px-8 pt-8 pb-6 border-b border-white/[0.04] bg-adu-surface/30">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-adu-surface flex items-center justify-center text-[22px] font-medium text-adu-text-secondary border border-white/[0.08] shadow-inner">
                    {profile.customer.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <SheetTitle className="text-[1.5rem] font-semibold text-white tracking-tight flex items-center gap-2">
                        {profile.customer.fullName}
                        {profile.customer.isVip && (
                          <Star className="w-4 h-4 text-adu-rose fill-adu-rose" />
                        )}
                      </SheetTitle>
                      <button 
                        onClick={() => setEditOpen(true)}
                        className="text-white/30 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-[14px] text-adu-text-muted mt-1 font-medium hover:text-white transition-colors cursor-pointer">
                      {profile.customer.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Subtle Context */}
              <div className="mt-4">
                <span className="text-[12px] font-medium text-white/50 tracking-wide uppercase">
                  {getSubtleContext(profile)}
                </span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
              
              {/* Asset Value Portfolio */}
              {(profile.memberships.length > 0 || profile.packages.length > 0) && (
                <div>
                  <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-4">
                    Programs
                  </h3>
                  <div className="space-y-3">
                    
                    {/* Memberships */}
                    {profile.memberships.map((m: any) => (
                      <div key={m.id} className="relative overflow-hidden bg-adu-periwinkle/5 border border-adu-periwinkle/20 rounded-none p-4 group hover:bg-adu-periwinkle/10 transition-colors">
                        <div className="relative z-10 flex justify-between items-start mb-4">
                          <div>
                            <p className="text-[15px] font-semibold text-white tracking-tight mb-0.5">{m.plan.name} Member</p>
                            <p className="text-[12px] text-adu-periwinkle/80 font-medium">Renews {format(new Date(m.nextBillingDate), "MMM d")}</p>
                          </div>
                          <span className="bg-adu-periwinkle text-[#0A0A0A] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                        </div>
                      </div>
                    ))}

                    {/* Packages */}
                    {profile.packages.map((p: any) => {
                      const total = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
                      const used = total - p.remainingSessions
                      return (
                        <div key={p.id} className="bg-adu-surface border border-white/[0.06] rounded-none p-4 hover:border-white/[0.1] transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <p className="text-[14px] font-semibold text-white tracking-tight">{p.package.name}</p>
                          </div>
                          {/* Circular Nodes */}
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from({ length: total }).map((_, i) => (
                              <div key={i} className={`w-3 h-3 rounded-full border ${i < used ? 'bg-adu-sky/20 border-adu-sky text-adu-sky flex items-center justify-center' : 'bg-transparent border-white/20'}`}>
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

              {/* Hospitality Drawer (Context) */}
              {profile.memories?.filter((m: any) => ["medical", "allergy", "behavioral", "preference"].includes(m.category)).length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-4">
                    Important Notes
                  </h3>
                  <div className="space-y-2">
                    {profile.memories.filter((m: any) => ["medical", "allergy", "behavioral", "preference"].includes(m.category)).map((m: any) => (
                      <div key={m.id} className={`rounded-none px-4 py-3 border ${ ["medical", "allergy"].includes(m.category) ? "bg-adu-warning/10 border-adu-warning/30 text-adu-warning" : "bg-white/[0.02] border-white/[0.06] text-white/80" }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] uppercase tracking-wider font-bold opacity-80">
                            {m.category === "allergy" ? "ALLERGY" : m.category === "medical" ? "MEDICAL" : "PREFERENCE"}
                          </span>
                          {m.isCritical && <span className="text-[9px] font-bold bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-none tracking-widest">CRITICAL</span>}
                        </div>
                        <p className="text-[13px] leading-relaxed">{m.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </>
        ) : null}
      </SheetContent>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-white">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Phone</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <div>
              <Label className="text-[12px] text-adu-text-secondary mb-2 block">Email</Label>
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-white rounded-none"
              />
            </div>
            <Button 
              onClick={handleEditSubmit} 
              disabled={savingEdit || !editName || !editPhone}
              className="w-full h-11 rounded-none bg-white text-black font-medium hover:bg-white/90"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Sheet>
  )
}
