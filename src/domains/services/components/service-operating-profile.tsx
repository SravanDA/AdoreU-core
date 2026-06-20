"use client"

// AdoreU — Service Operating Profile
// Replaces simple detail view with a comprehensive operational hub.

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getServiceAction, updateServiceProductsAction, updateServiceAction } from "../actions/service.actions"
import { listProductsAction } from "@/domains/inventory/actions/inventory.actions"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  serviceId: string | null
}

export function ServiceOperatingProfile({ open, onOpenChange, serviceId }: Props) {
  const [service, setService] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Edit state
  const [rebookWeeks, setRebookWeeks] = useState("")
  const [consumption, setConsumption] = useState<{ productId: string, quantity: string }[]>([])
  const [newProductId, setNewProductId] = useState("none")
  const [newQuantity, setNewQuantity] = useState("")

  useEffect(() => {
    if (open && serviceId) {
      setLoading(true)
      Promise.all([
        getServiceAction(serviceId),
        listProductsAction("consumable")
      ]).then(([sRes, pRes]) => {
        if (sRes.success) {
          const s = sRes.data
          setService(s)
          setRebookWeeks(s.recommendedRebookWeeks ? String(s.recommendedRebookWeeks) : "")
          setConsumption(s.serviceProducts?.map((sp: any) => ({
            productId: sp.productId,
            quantity: String(sp.quantityConsumed)
          })) || [])
        }
        if (pRes.success) {
          setProducts(pRes.data as any[])
        }
        setLoading(false)
      })
    }
  }, [open, serviceId])

  async function handleSave() {
    if (!serviceId) return
    setSaving(true)
    
    // Save Journey (Rebook Weeks)
    if (rebookWeeks !== (service.recommendedRebookWeeks ? String(service.recommendedRebookWeeks) : "")) {
      await updateServiceAction(serviceId, {
        recommendedRebookWeeks: rebookWeeks ? parseInt(rebookWeeks) : null
      })
    }

    // Save Consumption
    const productsToSave = consumption.map(c => ({
      productId: c.productId,
      quantityConsumed: parseFloat(c.quantity)
    }))
    await updateServiceProductsAction(serviceId, productsToSave)

    setSaving(false)
    onOpenChange(false)
  }

  function addConsumption() {
    if (newProductId === "none" || !newQuantity) return
    setConsumption([...consumption, { productId: newProductId, quantity: newQuantity }])
    setNewProductId("none")
    setNewQuantity("")
  }

  function removeConsumption(idx: number) {
    setConsumption(consumption.filter((_, i) => i !== idx))
  }

  if (!open) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[600px] sm:max-w-[600px] bg-adu-background border-l border-white/[0.06] p-0 flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-white/40">Loading Operating Profile…</p>
          </div>
        ) : !service ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-white/40">Service not found.</p>
          </div>
        ) : (
          <>
            <SheetHeader className="px-8 pt-8 pb-6 border-b border-white/[0.04] bg-white/[0.01]">
              <SheetTitle className="text-[1.5rem] font-light text-white tracking-tight">{service.name}</SheetTitle>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-[12px] uppercase tracking-widest text-adu-periwinkle font-bold bg-adu-periwinkle/10 px-2 py-0.5 rounded-none">
                  {service.category?.name || "Uncategorized"}
                </span>
                <span className="text-[13px] text-white/60">{service.durationMinutes} min</span>
                <span className="text-[13px] text-white/60">₹{Number(service.price).toLocaleString("en-IN")}</span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-10">
              
              {/* DELIVERY */}
              <section>
                <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-4">Delivery</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/[0.02] border border-white/[0.04] p-5 rounded-none">
                    <p className="text-[12px] text-white/40 mb-2">Eligible Staff</p>
                    {service.staffServices?.length === 0 ? (
                      <p className="text-[13px] text-white/60 italic">No staff assigned</p>
                    ) : (
                      <div className="flex -space-x-2">
                        {service.staffServices?.map((ss: any) => (
                          <div key={ss.staff.id} className="w-8 h-8 rounded-full bg-adu-surface border border-white/[0.08] flex items-center justify-center text-[10px] font-medium text-white shadow-sm" title={ss.staff.fullName}>
                            {ss.staff.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="bg-white/[0.02] border border-white/[0.04] p-5 rounded-none">
                    <p className="text-[12px] text-white/40 mb-2">Required Resources</p>
                    <p className="text-[13px] text-white/60">None configured</p>
                  </div>
                </div>
              </section>

              {/* CONSUMPTION */}
              <section>
                <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-4">Inventory Consumption</h3>
                <div className="bg-white/[0.02] border border-white/[0.04] rounded-none overflow-hidden">
                  {consumption.length === 0 ? (
                    <div className="p-6 text-center border-b border-white/[0.04]">
                      <p className="text-[13px] text-white/40 italic">No products consumed during this service.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.04]">
                      {consumption.map((c, i) => {
                        const product = products.find(p => p.id === c.productId)
                        return (
                          <div key={i} className="p-4 flex items-center justify-between">
                            <div>
                              <p className="text-[13px] text-white font-medium">{product?.name || "Unknown Product"}</p>
                              <p className="text-[11px] text-white/40">~₹{product ? (Number(product.costPrice) * parseFloat(c.quantity)).toFixed(2) : 0}</p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[13px] text-white font-mono">{c.quantity} {product?.unitOfMeasure || "unit"}</span>
                              <button onClick={() => removeConsumption(i)} className="text-[11px] text-adu-critical/60 hover:text-adu-critical transition-colors">Remove</button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  
                  <div className="p-4 bg-white/[0.01] flex gap-2 items-end">
                    <div className="flex-1">
                      <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-1 block">Product</label>
                      <Select value={newProductId} onValueChange={(val) => setNewProductId(val || "")}>
                        <SelectTrigger className="h-9 bg-adu-surface border-0 text-white rounded-none text-[12px]"><SelectValue placeholder="Select product" /></SelectTrigger>
                        <SelectContent className="bg-adu-surface border-adu-border max-h-48">
                          <SelectItem value="none">Select product</SelectItem>
                          {products.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name} ({p.unitOfMeasure})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24">
                      <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-1 block">Quantity</label>
                      <Input 
                        type="number" 
                        value={newQuantity} 
                        onChange={e => setNewQuantity(e.target.value)} 
                        className="h-9 bg-adu-surface border-0 text-white rounded-none text-[12px]" 
                      />
                    </div>
                    <Button onClick={addConsumption} disabled={newProductId === "none" || !newQuantity} className="h-9 px-4 bg-white/10 hover:bg-white/20 text-white rounded-none text-[12px]">Add</Button>
                  </div>
                </div>
              </section>

              {/* CUSTOMER JOURNEY */}
              <section>
                <h3 className="text-[11px] font-bold text-white/30 uppercase tracking-widest mb-4">Customer Journey</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-2 block">Recommended Rebook</label>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="number" 
                        value={rebookWeeks} 
                        onChange={e => setRebookWeeks(e.target.value)} 
                        placeholder="e.g. 6"
                        className="h-10 bg-adu-surface border-0 text-white rounded-none text-[13px] flex-1" 
                      />
                      <span className="text-[13px] text-white/40 w-12">weeks</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-adu-text-muted uppercase tracking-wider mb-2 block">Membership Eligible</label>
                    <div className="h-10 bg-white/[0.02] border border-white/[0.04] rounded-none flex items-center px-4">
                      <p className="text-[13px] text-white/60">Yes (Default)</p>
                    </div>
                  </div>
                </div>
              </section>

            </div>

            <div className="px-8 py-4 border-t border-white/[0.04] bg-adu-background flex gap-3">
              <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1 rounded-none h-11 border-white/[0.08] text-[13px]">Close</Button>
              <ActionButton onClick={handleSave} disabled={saving} className="flex-1 bg-adu-periwinkle text-adu-text-inverse rounded-none h-11 text-[13px] font-semibold">Save Profile</ActionButton>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
