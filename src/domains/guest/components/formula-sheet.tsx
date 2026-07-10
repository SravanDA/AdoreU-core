"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { InlinePreparation } from "@/components/ui/hospitality-loading"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createFormulaAction, getCustomerFormulasAction } from "../actions/formula.actions"
import { listInventoryItemsAction } from "@/domains/catalog/inventory/actions/inventory.actions"
import { Button } from "@/components/ui/button"

interface FormulaSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: string
  customerName: string
}

export function FormulaSheet({ open, onOpenChange, customerId, customerName }: FormulaSheetProps) {
  const [view, setView] = useState<"list" | "create">("list")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const [formulas, setFormulas] = useState<any[]>([])
  const [inventoryItems, setInventoryItems] = useState<any[]>([])
  
  // Create State
  const [notes, setNotes] = useState("")
  const [components, setComponents] = useState<{ inventoryItemId: string; quantity: string; unit: string }[]>([])

  useEffect(() => {
    if (open) {
      setView("list")
      setNotes("")
      setComponents([])
      loadData()
    }
  }, [open, customerId])

  async function loadData() {
    setLoading(true)
    const [formulasRes, inventoryRes] = await Promise.all([
      getCustomerFormulasAction(customerId),
      listInventoryItemsAction()
    ])
    if (formulasRes.success && formulasRes.data) setFormulas(formulasRes.data as any)
    if (inventoryRes.success && inventoryRes.data) setInventoryItems(inventoryRes.data as any)
    setLoading(false)
  }

  function addComponent() {
    setComponents([...components, { inventoryItemId: "", quantity: "", unit: "g" }])
  }

  function updateComponent(index: number, key: string, value: string) {
    const newComponents = [...components]
    newComponents[index] = { ...newComponents[index], [key]: value }
    setComponents(newComponents)
  }

  function removeComponent(index: number) {
    setComponents(components.filter((_, i) => i !== index))
  }

  async function handleCreate() {
    if (components.length === 0 || components.some(c => !c.inventoryItemId || !c.quantity)) return
    
    setSaving(true)
    const res = await createFormulaAction({
      customerId,
      notes,
      components: components.map(c => ({
        inventoryItemId: c.inventoryItemId,
        quantity: Number(c.quantity),
        unit: c.unit
      }))
    })
    setSaving(false)
    if (res.success) {
      setView("list")
      loadData()
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl bg-adu-background border-l border-white/15 p-0 flex flex-col rounded-[20px]">
        <SheetHeader className="px-8 py-6 border-b border-white/15 bg-white/[0.01]">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-light text-white tracking-tight">
              Treatment Formulas
            </SheetTitle>
            {view === "list" && (
              <ActionButton 
                onClick={() => { setView("create"); setNotes(""); setComponents([]); }}
                className="bg-white/10 text-white hover:bg-white/20 rounded-[20px] h-8 px-4 text-micro uppercase tracking-wider font-bold transition-colors"
              >
                + New Formula
              </ActionButton>
            )}
            {view === "create" && (
              <Button 
                onClick={() => setView("list")}
                className="text-micro font-bold text-white/40 uppercase tracking-widest hover:text-white"
              >
                Cancel
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
          {loading && view === "list" && (
            <InlinePreparation message="Checking guest formulas..." />
          )}

          {view === "list" && !loading && formulas.length === 0 && (
            <div className="text-center py-12">
              <p className="text-body text-white/40 font-light">No formulas recorded for {customerName}.</p>
            </div>
          )}

          {view === "list" && !loading && formulas.length > 0 && (
            <div className="space-y-6">
              {formulas.map(f => (
                <div key={f.id} className="border border-white/15 bg-white/[0.01] p-6 rounded-[20px] space-y-4">
                  <div className="flex justify-between items-start border-b border-white/15 pb-4">
                    <p className="text-caption2 text-white/60 font-medium">{new Date(f.createdAt).toLocaleDateString()}</p>
                  </div>
                  {f.notes && (
                    <p className="text-body text-white italic">"{f.notes}"</p>
                  )}
                  <div className="space-y-2">
                    <p className="text-micro uppercase tracking-widest font-bold text-white/30">Mix Formulation</p>
                    {f.components.map((c: any) => (
                      <div key={c.id} className="flex justify-between items-center text-body">
                        <span className="text-white">{c.inventoryItem?.name || "Unknown Product"}</span>
                        <span className="text-white/60 font-mono">{c.quantity} {c.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {view === "create" && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="space-y-2">
                <h3 className="text-caption2 uppercase tracking-widest font-bold text-adu-text-muted">Formulation Details</h3>
                <p className="text-body text-white/50">Record exactly what was mixed or used.</p>
              </div>

              <div className="space-y-4">
                {components.map((comp, idx) => (
                  <div key={idx} className="flex gap-4 items-end border border-white/15 p-4 bg-white/[0.01]">
                    <div className="flex-1 space-y-2">
                      <Label className="text-micro uppercase tracking-widest font-bold text-white/40">Product</Label>
                      <Select value={comp.inventoryItemId} onValueChange={val => updateComponent(idx, "inventoryItemId", val || "")}>
                        <SelectTrigger className="bg-transparent border border-white/15 h-11 text-white rounded-[20px]">
                          <SelectValue placeholder="Select product..." />
                        </SelectTrigger>
                        <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                          {inventoryItems.map(item => (
                            <SelectItem key={item.id} value={item.id} className="rounded-[20px]">
                              {item.product?.name || "Unknown Product"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24 space-y-2">
                      <Label className="text-micro uppercase tracking-widest font-bold text-white/40">Amount</Label>
                      <Input 
                        type="number"
                        value={comp.quantity}
                        onChange={e => updateComponent(idx, "quantity", e.target.value)}
                        className="bg-transparent border border-white/15 h-11 text-white rounded-[20px]"
                      />
                    </div>
                    <div className="w-20 space-y-2">
                      <Label className="text-micro uppercase tracking-widest font-bold text-white/40">Unit</Label>
                      <Select value={comp.unit} onValueChange={val => updateComponent(idx, "unit", val || "")}>
                        <SelectTrigger className="bg-transparent border border-white/15 h-11 text-white rounded-[20px] px-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-adu-background border-white/15 rounded-[20px]">
                          <SelectItem value="g" className="rounded-[20px]">g</SelectItem>
                          <SelectItem value="ml" className="rounded-[20px]">ml</SelectItem>
                          <SelectItem value="oz" className="rounded-[20px]">oz</SelectItem>
                          <SelectItem value="pump" className="rounded-[20px]">pump</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button 
                      onClick={() => removeComponent(idx)}
                      className="h-11 px-3 text-adu-critical/60 hover:text-adu-critical transition-colors"
                    >
                      ×
                    </Button>
                  </div>
                ))}

                <Button 
                  onClick={addComponent}
                  className="text-micro font-bold text-adu-sky uppercase tracking-widest transition-colors" > + Add Component </Button> </div> <div className="space-y-2"> <Label className="text-micro uppercase tracking-widest font-bold text-adu-text-muted">Clinical Notes / Developer Volume</Label> <Textarea value={notes} onChange={e => setNotes(e.target.value)}
                  className="bg-transparent border border-white/15 text-white rounded-[20px] min-h-[100px] text-body"
                  placeholder="e.g. Used 20 vol on roots for 30 mins..."
                />
              </div>
            </div>
          )}
        </div>

        {view === "create" && (
          <div className="p-6 border-t border-white/15 bg-white/[0.01]">
            <ActionButton 
              onClick={handleCreate}
              disabled={saving || components.length === 0}
              className="w-full bg-white hover:bg-gray-200 rounded-[20px] h-12 text-caption2 uppercase tracking-wider font-bold transition-colors !"
            >
              Save Formula
            </ActionButton>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
