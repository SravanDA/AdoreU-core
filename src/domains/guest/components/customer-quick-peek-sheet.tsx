"use client"

// AdoreU — Relationship Hub (One-Glance Profile)
// The evolved version of the Customer Profile. Narrative-driven, value-focused.

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { getCustomerProfileAction, updateCustomerAction } from "@/domains/guest/actions/customer.actions"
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
          setEditName((res.data as any).fullName || "")
          setEditPhone((res.data as any).phone || "")
          setEditEmail((res.data as any).email || "")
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
    
    if (p.isVip) parts.push("VIP")
    else if (p.memberships && p.memberships.length > 0) parts.push("Member")
    else parts.push("Regular")
    
    parts.push(`${p.totalVisits} Visits`)
    
    return parts.join(" • ")
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-[500px] sm:max-w-[500px] shadow-2xl h-full flex flex-col p-0 bg-adu-background shadow-2xl relative">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 rounded-full border-2 border-adu-periwinkle/30 border-t-adu-periwinkle animate-spin" />
          </div>
        ) : profile ? (
          <>
            <SheetHeader className="px-8 pt-8 pb-6 border-b border-adu-border bg-adu-surface/30">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-adu-surface flex items-center justify-center text-h5 font-medium text-adu-text-secondary border border-adu-border shadow-inner">
                    {profile.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <SheetTitle className="text-[1.5rem] font-semibold text-adu-text tracking-tight flex items-center gap-2">
                        {profile.fullName}
                        {profile.isVip && (
                          <Star className="w-4 h-4 text-adu-rose fill-adu-rose" />
                        )}
                      </SheetTitle>
                      <Button 
                        onClick={() => setEditOpen(true)}
                        className="text-adu-text/30 hover:text-adu-text transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-body text-adu-text-muted mt-1 font-medium hover:text-adu-text transition-colors cursor-pointer">
                      {profile.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Subtle Context */}
              <div className="mt-4">
                <span className="text-caption2 font-medium text-adu-text-secondary tracking-wide uppercase">
                  {getSubtleContext(profile)}
                </span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
              
              {/* Asset Value Portfolio */}
              {((profile.memberships && profile.memberships.length > 0) || (profile.packages && profile.packages.length > 0)) && (
                <div>
                  <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">
                    Programs
                  </h3>
                  <div className="space-y-3">
                    
                    {/* Memberships */}
                    {profile.memberships?.map((m: any) => (
                      <div key={m.id} className="relative overflow-hidden bg-adu-periwinkle/5 border border-adu-periwinkle/20 rounded-[20px] p-4 group hover:bg-adu-periwinkle/10 transition-colors">
                        <div className="relative z-10 flex justify-between items-start mb-4">
                          <div>
                            <p className="text-subheading font-semibold text-adu-text tracking-tight mb-0.5">{m.Membership.name} Member</p>
                            <p className="text-caption2 text-adu-periwinkle/80 font-medium">Renews {format(new Date(m.nextBillingDate), "MMM d")}</p>
                          </div>
                          <span className="bg-adu-periwinkle text-[#0A0A0A] text-micro font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                        </div>
                      </div>
                    ))}

                    {/* Packages */}
                    {profile.packages?.map((p: any) => {
                      const total = p.package.packageServices.reduce((acc: number, ps: any) => acc + ps.sessionCount, 0)
                      const used = total - p.remainingSessions
                      return (
                        <div key={p.id} className="bg-adu-surface border border-adu-border rounded-[20px] p-4 hover:border-adu-border transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <p className="text-body font-semibold text-adu-text tracking-tight">{p.package.name}</p>
                          </div>
                          {/* Circular Nodes */}
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from({ length: total }).map((_, i) => (
                              <div key={i} className={`w-3 h-3 rounded-full border ${i < used ? 'bg-adu-sky/20 border-adu-sky text-adu-sky flex items-center justify-center' : 'bg-transparent border-adu-border'}`}>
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
                  <h3 className="text-micro font-semibold text-adu-text-muted uppercase tracking-widest mb-4">
                    Important Notes
                  </h3>
                  <div className="space-y-2">
                    {profile.memories.filter((m: any) => ["medical", "allergy", "behavioral", "preference"].includes(m.category)).map((m: any) => (
                      <div key={m.id} className={`rounded-[20px] px-4 py-3 border ${ ["medical", "allergy"].includes(m.category) ? "bg-adu-warning/10 border-adu-warning/30 text-adu-warning" : "bg-adu-surface border-adu-border text-adu-text" }`}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-micro uppercase tracking-wider font-semibold opacity-80">
                            {m.category === "allergy" ? "ALLERGY" : m.category === "medical" ? "MEDICAL" : "PREFERENCE"}
                          </span>
                          {m.isCritical && <span className="text-micro font-semibold bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-[20px] tracking-widest">CRITICAL</span>}
                        </div>
                        <p className="text-caption leading-relaxed">{m.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </>
        ) : null}
        </div>
      </SheetContent>

      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-adu-background border-adu-border rounded-[20px] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[1.2rem] font-semibold text-adu-text">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 pt-4">
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-adu-text rounded-[20px]"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Phone</Label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-adu-text rounded-[20px]"
              />
            </div>
            <div>
              <Label className="text-caption2 text-adu-text-secondary mb-2 block">Email</Label>
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="bg-adu-surface border-0 h-11 text-adu-text rounded-[20px]"
              />
            </div>
            <Button 
              onClick={handleEditSubmit} 
              disabled={savingEdit || !editName || !editPhone}
              className="w-full font-medium hover:bg-adu-surface-hover !"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Sheet>
  )
}
