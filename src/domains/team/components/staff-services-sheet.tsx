"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { updateStaffServicesAction } from "../actions/team.actions"
import { listServicesAction } from "@/domains/services/actions/service.actions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  currentServices: any[]
  onSaved: () => void
}

export function StaffServicesSheet({ open, onOpenChange, staffId, currentServices, onSaved }: Props) {
  const [allServices, setAllServices] = useState<any[]>([])
  const [selections, setSelections] = useState<Record<string, { selected: boolean, durationOverride?: string, priceOverride?: string }>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      listServicesAction({ isActive: true }).then(res => {
        if (res.success) {
          const list = (res.data as any).services || []
          setAllServices(list)
          
          const initial: Record<string, any> = {}
          list.forEach((s: any) => {
            const existing = currentServices.find(cs => cs.serviceId === s.id)
            if (existing) {
              initial[s.id] = {
                selected: true,
                durationOverride: existing.durationOverride ? String(existing.durationOverride) : "",
                priceOverride: existing.priceOverride ? String(existing.priceOverride) : ""
              }
            } else {
              initial[s.id] = { selected: false, durationOverride: "", priceOverride: "" }
            }
          })
          setSelections(initial)
        }
      })
    }
  }, [open, currentServices])

  async function handleSave() {
    setSaving(true)
    const toSave = Object.entries(selections)
      .filter(([_, v]) => v.selected)
      .map(([id, v]) => ({
        serviceId: id,
        durationOverride: v.durationOverride ? parseInt(v.durationOverride) : null,
        priceOverride: v.priceOverride ? parseFloat(v.priceOverride) : null
      }))
    
    await updateStaffServicesAction(staffId, toSave)
    setSaving(false)
    onSaved()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[500px] sm:max-w-[500px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4 border-b border-white/[0.04]">
          <SheetTitle className="text-[1.2rem] font-semibold text-white">Eligible Services</SheetTitle>
          <p className="text-[13px] text-adu-text-muted mt-1">Assign services and set professional-specific overrides.</p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
          {allServices.map(s => {
            const sel = selections[s.id]
            if (!sel) return null
            return (
              <div key={s.id} className={`p-4 rounded-none border transition-colors ${sel.selected ? "bg-adu-surface border-adu-periwinkle/30" : "bg-white/[0.01] border-white/[0.04] hover:bg-white/[0.03]"}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      checked={sel.selected} 
                      onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], selected: e.target.checked } }))}
                      className="w-4 h-4 rounded-none border-white/20 bg-white/5 accent-adu-periwinkle"
                    />
                    <div>
                      <p className="text-[14px] font-medium text-white">{s.name}</p>
                      <p className="text-[12px] text-adu-text-muted">{s.durationMinutes} min · ₹{Number(s.price)}</p>
                    </div>
                  </div>
                </div>

                {sel.selected && (
                  <div className="ml-7 mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-1 block">Duration Override</label>
                      <Input 
                        placeholder={String(s.durationMinutes)} 
                        value={sel.durationOverride}
                        onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], durationOverride: e.target.value } }))}
                        className="h-8 bg-adu-background border-white/10 text-[12px] text-white" 
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-1 block">Price Override</label>
                      <Input 
                        placeholder={String(Number(s.price))} 
                        value={sel.priceOverride}
                        onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], priceOverride: e.target.value } }))}
                        className="h-8 bg-adu-background border-white/10 text-[12px] text-white" 
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="px-8 py-4 border-t border-white/[0.04] flex gap-3">
          <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1 rounded-none h-10 border-white/[0.08] text-[13px]">Cancel</Button>
          <ActionButton onClick={handleSave} disabled={saving} className="flex-1 bg-adu-periwinkle text-adu-text-inverse rounded-none h-10 text-[13px] font-semibold">Save Assignments</ActionButton>
        </div>
      </SheetContent>
    </Sheet>
  )
}
