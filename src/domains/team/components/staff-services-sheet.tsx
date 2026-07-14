"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { updateStaffServicesAction } from "../actions/team.actions"
import { listServicesAction } from "@/domains/catalog/actions/service.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  currentServices: any[]
  onSaved: () => void
}

export function StaffServicesSheet({ open, onOpenChange, staffId, currentServices, onSaved }: Props) {
  const [allServices, setAllServices] = useState<any[]>([])
  const [selections, setSelections] = useState<Record<string, { selected: boolean, durationOverride?: string, priceOverride?: string, isSpecialty?: boolean, skillLevel?: string }>>({})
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
                priceOverride: existing.priceOverride ? String(existing.priceOverride) : "",
                isSpecialty: existing.isSpecialty || false,
                skillLevel: existing.skillLevel || "intermediate"
              }
            } else {
              initial[s.id] = { selected: false, durationOverride: "", priceOverride: "", isSpecialty: false, skillLevel: "intermediate" }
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
        priceOverride: v.priceOverride ? parseFloat(v.priceOverride) : null,
        isSpecialty: v.isSpecialty,
        skillLevel: v.skillLevel
      }))
    
    await updateStaffServicesAction(staffId, toSave)
    setSaving(false)
    onSaved()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[500px] sm:max-w-[500px] bg-adu-background p-0 flex flex-col">
        <SheetHeader className="px-8 pt-8 pb-4 border-b border-adu-border">
          <SheetTitle className="text-[1.2rem] font-semibold text-adu-text">Eligible Services</SheetTitle>
          <p className="text-caption text-adu-text-muted mt-1">Assign services and set professional-specific overrides.</p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-4">
          {allServices.map(s => {
            const sel = selections[s.id]
            if (!sel) return null
            return (
              <div key={s.id} className={`p-4 rounded-[20px] border transition-colors ${sel.selected ? "bg-adu-surface border-adu-periwinkle/30" : "bg-adu-surface border-adu-border hover:bg-adu-surface-hover"}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      checked={sel.selected} 
                      onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], selected: e.target.checked } }))}
                      className="w-4 h-4 rounded-[20px] border-adu-border bg-adu-surface accent-adu-periwinkle"
                    />
                    <div>
                      <p className="text-body font-medium text-adu-text">{s.name}</p>
                      <p className="text-caption2 text-adu-text-muted">{s.durationMinutes} min · <CurrencyDisplay amount={Number(s.price)} /></p>
                    </div>
                  </div>
                </div>

                {sel.selected && (
                  <div className="ml-7 mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-1 block">Duration Override</label>
                        <Input 
                          placeholder={String(s.durationMinutes)} 
                          value={sel.durationOverride}
                          onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], durationOverride: e.target.value } }))}
                          className="h-8 bg-adu-background border-adu-border text-caption2 text-adu-text" 
                        />
                      </div>
                      <div>
                        <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-1 block">Price Override</label>
                        <Input 
                          placeholder={String(Number(s.price))} 
                          value={sel.priceOverride}
                          onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], priceOverride: e.target.value } }))}
                          className="h-8 bg-adu-background border-adu-border text-caption2 text-adu-text" 
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-1 block">Skill Level</label>
                        <select 
                          value={sel.skillLevel}
                          onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], skillLevel: e.target.value } }))}
                          className="w-full h-8 px-3 bg-adu-background border border-adu-border text-caption2 text-adu-text rounded-[20px] focus:outline-none focus:border-adu-border"
                        >
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2 mt-4">
                        <input 
                          type="checkbox"
                          checked={sel.isSpecialty}
                          onChange={e => setSelections(prev => ({ ...prev, [s.id]: { ...prev[s.id], isSpecialty: e.target.checked } }))}
                          className="w-4 h-4 rounded-[20px] border-adu-border bg-adu-surface accent-adu-periwinkle"
                        />
                        <label className="text-caption2 font-medium text-adu-text">Mark as Specialty</label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="px-8 py-4 border-t border-adu-border flex gap-3">
          <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1 rounded-[20px] h-10 border-adu-border text-caption">Cancel</Button>
          <ActionButton onClick={handleSave} disabled={saving} className="flex-1 bg-adu-periwinkle text-adu-text-inverse text-caption font-semibold">Save Assignments</ActionButton>
        </div>
      </SheetContent>
    </Sheet>
  )
}
