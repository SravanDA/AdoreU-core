"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { addCommissionRuleAction, removeCommissionRuleAction } from "../actions/team.actions"
import { getCategoriesForCommissionAction } from "@/domains/revenue/actions/payroll.actions"
import { Plus, Trash2 } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  staffId: string
  rules: any[]
  ledger: any[]
  onSaved: () => void
}

export function StaffCommissionSheet({ open, onOpenChange, staffId, rules, ledger, onSaved }: Props) {
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [type, setType] = useState("percentage")
  const [rate, setRate] = useState("")
  const [categoryId, setCategoryId] = useState<string>("all")
  
  const [isSlidingScale, setIsSlidingScale] = useState(false)
  const [tiers, setTiers] = useState<{threshold: string, rate: string}[]>([])

  const [categories, setCategories] = useState<{serviceCategories: any[], productCategories: any[]}>({
    serviceCategories: [],
    productCategories: []
  })

  useEffect(() => {
    if (open) {
      getCategoriesForCommissionAction().then(res => {
        if (res.success) setCategories(res.data)
      })
    }
  }, [open])

  async function handleAdd() {
    if (!rate && !isSlidingScale) return
    setSaving(true)
    
    let slidingScaleTiers = null
    if (isSlidingScale && tiers.length > 0) {
      slidingScaleTiers = tiers
        .filter(t => t.threshold && t.rate)
        .map(t => ({
          threshold: parseFloat(t.threshold),
          rate: parseFloat(t.rate)
        }))
    }

    await addCommissionRuleAction(staffId, {
      commissionType: type,
      rate: isSlidingScale ? 0 : parseFloat(rate),
      categoryId: categoryId === "all" ? undefined : categoryId,
      slidingScaleTiers,
      effectiveFrom: new Date()
    })
    
    setSaving(false)
    setAdding(false)
    setRate("")
    setTiers([])
    setIsSlidingScale(false)
    onSaved()
  }

  async function handleRemove(id: string) {
    await removeCommissionRuleAction(id)
    onSaved()
  }

  function addTier() {
    setTiers([...tiers, { threshold: "", rate: "" }])
  }

  function removeTier(index: number) {
    setTiers(tiers.filter((_, i) => i !== index))
  }

  function updateTier(index: number, field: "threshold" | "rate", value: string) {
    const newTiers = [...tiers]
    newTiers[index][field] = value
    setTiers(newTiers)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="fixed inset-0 flex flex-row gap-0 h-full outline-none bg-transparent p-0 justify-end !w-full">
        <div className="w-[500px] sm:max-w-[500px] h-full flex flex-col p-0 bg-adu-background border-l border-transparent bg-clip-padding relative">
          <SheetHeader className="px-8 pt-8 pb-4 border-b border-adu-border">
            <SheetTitle className="text-[1.2rem] font-semibold text-adu-text">Commission Rules</SheetTitle>
            <p className="text-caption text-adu-text-muted mt-1">Manage earning rules and sliding scales.</p>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-micro text-adu-text/30 uppercase tracking-widest font-semibold">Active Rules</h3>
                {!adding && (
                  <Button onClick={() => setAdding(true)} className="text-micro text-adu-periwinkle hover:underline">
                    + Add Rule
                  </Button>
                )}
              </div>

              {adding && (
                <div className="bg-adu-surface border border-adu-border p-5 rounded-[24px] mb-6 space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-2 block">Category</label>
                      <Select value={categoryId} onValueChange={(val) => setCategoryId(val as string)}>
                        <SelectTrigger className="h-10 bg-adu-background border-adu-border text-adu-text rounded-[12px] text-caption2"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-adu-surface border-adu-border">
                          <SelectItem value="all">All Products & Services</SelectItem>
                          {categories.serviceCategories.length > 0 && <SelectItem value="header_svc" disabled className="font-semibold text-adu-text-muted mt-2">Services</SelectItem>}
                          {categories.serviceCategories.map(c => <SelectItem key={c.id} value={c.id} className="pl-6">{c.name}</SelectItem>)}
                          {categories.productCategories.length > 0 && <SelectItem value="header_prod" disabled className="font-semibold text-adu-text-muted mt-2">Products</SelectItem>}
                          {categories.productCategories.map(c => <SelectItem key={c.id} value={c.id} className="pl-6">{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-2 block">Type</label>
                      <Select value={type} onValueChange={(val) => {
                        setType(val as any)
                        if (val === "fixed") setIsSlidingScale(false)
                      }}>
                        <SelectTrigger className="h-10 bg-adu-background border-adu-border text-adu-text rounded-[12px] text-caption2"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-adu-surface border-adu-border">
                          <SelectItem value="percentage">Percentage (%)</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {type === "percentage" && (
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="sliding" 
                        checked={isSlidingScale}
                        onChange={e => setIsSlidingScale(e.target.checked)}
                        className="rounded border-adu-border bg-adu-background"
                      />
                      <label htmlFor="sliding" className="text-caption text-adu-text-secondary cursor-pointer">Use Sliding Scale Tiers</label>
                    </div>
                  )}

                  {!isSlidingScale ? (
                    <div>
                      <label className="text-micro text-adu-text-muted uppercase tracking-wider mb-2 block">Rate / Amount</label>
                      <Input 
                        type="number" 
                        value={rate} 
                        onChange={e => setRate(e.target.value)} 
                        placeholder={type === "percentage" ? "e.g., 40" : "e.g., 500"}
                        className="h-10 bg-adu-background border-adu-border text-adu-text rounded-[12px] text-caption2" 
                      />
                    </div>
                  ) : (
                    <div className="space-y-3 bg-adu-background p-4 rounded-[16px] border border-adu-border">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-micro text-adu-text-muted uppercase tracking-wider block">Tiers</label>
                        <Button variant="ghost" size="sm" onClick={addTier} className="h-6 px-2 text-micro text-indigo-400 hover:bg-indigo-500/10"><Plus className="w-3 h-3 mr-1"/> Add Tier</Button>
                      </div>
                      
                      {tiers.length === 0 && <p className="text-caption2 text-adu-text-muted italic text-center py-2">No tiers added.</p>}
                      
                      {tiers.map((tier, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="flex-1 flex items-center bg-adu-surface rounded-[8px] border border-adu-border overflow-hidden">
                            <span className="text-caption2 text-adu-text-muted px-3 border-r border-adu-border bg-adu-surface-hover">Over</span>
                            <Input 
                              type="number" 
                              value={tier.threshold}
                              onChange={e => updateTier(index, "threshold", e.target.value)}
                              placeholder="Revenue"
                              className="h-8 border-0 rounded-none bg-transparent text-caption2 focus-visible:ring-0" 
                            />
                          </div>
                          <div className="w-[100px] flex items-center bg-adu-surface rounded-[8px] border border-adu-border overflow-hidden">
                            <Input 
                              type="number" 
                              value={tier.rate}
                              onChange={e => updateTier(index, "rate", e.target.value)}
                              placeholder="Rate"
                              className="h-8 border-0 rounded-none bg-transparent text-caption2 focus-visible:ring-0" 
                            />
                            <span className="text-caption2 text-adu-text-muted px-2 border-l border-adu-border bg-adu-surface-hover">%</span>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => removeTier(index)} className="h-8 w-8 text-adu-text-muted hover:text-adu-critical shrink-0">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2 justify-end pt-2">
                    <Button onClick={() => setAdding(false)} variant="outline" className="h-9 text-caption2 border-adu-border rounded-[12px]">Cancel</Button>
                    <ActionButton onClick={handleAdd} disabled={saving || (!isSlidingScale && !rate) || (isSlidingScale && tiers.length === 0)} className="h-9 text-caption2 bg-adu-periwinkle text-adu-text-inverse font-semibold rounded-[12px]">Save Rule</ActionButton>
                  </div>
                </div>
              )}

              {rules.length === 0 && !adding ? (
                <div className="bg-adu-surface border border-adu-border p-8 rounded-[24px] text-center">
                  <p className="text-caption text-adu-text-secondary font-medium">No commission rules defined.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {rules.map(r => (
                    <div key={r.id} className="bg-adu-surface border border-adu-border p-4 rounded-[20px] flex items-center justify-between group">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-caption font-semibold capitalize text-adu-text">{r.commissionType} Rule</p>
                          {r.categoryId && <span className="text-micro px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-medium">Category Specific</span>}
                          {r.slidingScaleTiers && <span className="text-micro px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">Sliding Scale</span>}
                        </div>
                        <p className="text-micro text-adu-text-muted">Effective {new Date(r.effectiveFrom).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        {!r.slidingScaleTiers ? (
                          <span className="text-body font-semibold text-adu-text">{r.commissionType === "percentage" ? `${r.rate}%` : `₹${r.rate}`}</span>
                        ) : (
                          <span className="text-caption text-emerald-400 font-semibold">{r.slidingScaleTiers.length} Tiers</span>
                        )}
                        <Button onClick={() => handleRemove(r.id)} className="text-micro text-adu-critical opacity-0 group-hover:opacity-100 transition-opacity">Remove</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-micro text-adu-text/30 uppercase tracking-widest font-semibold mb-4">Ledger History</h3>
              {ledger.length === 0 ? (
                <p className="text-caption text-adu-text-muted italic">No ledger entries yet.</p>
              ) : (
                <div className="space-y-3">
                  {ledger.map(l => (
                    <div key={l.id} className="flex items-center justify-between border-b border-adu-border pb-3 last:border-0">
                      <div>
                        <p className="text-caption font-medium text-adu-text">Invoice #{l.invoice?.invoiceNumber || "Unknown"}</p>
                        <p className="text-micro text-adu-text-muted">{new Date(l.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-body font-semibold text-adu-text"><CurrencyDisplay amount={Number(l.amount).toLocaleString("en-IN")} /></p>
                        <p className={`text-micro uppercase tracking-wider font-semibold ${l.status === 'paid' ? 'text-adu-positive' : 'text-adu-warning'}`}>{l.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
