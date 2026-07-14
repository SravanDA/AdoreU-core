"use client"

// AdoreU — Service Operating Profile
// Replaces simple detail view with a comprehensive operational hub.

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ActionButton } from "@/components/ui/action-button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getServiceAction, updateServiceProductsAction, updateServiceAction, assignStaffToServiceAction, removeStaffFromServiceAction, assignAllStaffToServiceAction } from "../actions/service.actions"
import { listProductsAction } from "@/domains/catalog/inventory/actions/inventory.actions"
import { listTeamMembersAction } from "@/domains/team/actions/team.actions"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  serviceId: string | null
}

export function ServiceOperatingProfile({ open, onOpenChange, serviceId }: Props) {
  const [service, setService] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Edit state
  const [rebookWeeks, setRebookWeeks] = useState("")
  const [consumption, setConsumption] = useState<{ productId: string, quantity: string }[]>([])
  const [newProductId, setNewProductId] = useState("none")
  const [newQuantity, setNewQuantity] = useState("")
  const [newStaffId, setNewStaffId] = useState("none")

  useEffect(() => {
    if (open && serviceId) {
      setLoading(true)
      Promise.all([
        getServiceAction(serviceId),
        listProductsAction("consumable"),
        listTeamMembersAction()
      ]).then(([sRes, pRes, tRes]) => {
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
        if (tRes.success) {
          setTeamMembers(tRes.data as any[])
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

  async function handleAddStaff() {
    if (!serviceId || newStaffId === "none") return
    setSaving(true)
    const res = await assignStaffToServiceAction(serviceId, { staffId: newStaffId })
    if (res.success) {
      const sRes = await getServiceAction(serviceId)
      if (sRes.success) setService(sRes.data)
      setNewStaffId("none")
    }
    setSaving(false)
  }

  async function handleRemoveStaff(staffId: string) {
    if (!serviceId) return
    setSaving(true)
    const res = await removeStaffFromServiceAction(serviceId, staffId)
    if (res.success) {
      const sRes = await getServiceAction(serviceId)
      if (sRes.success) setService(sRes.data)
    }
    setSaving(false)
  }

  async function handleAssignAllStaff() {
    if (!serviceId) return
    setSaving(true)
    const res = await assignAllStaffToServiceAction(serviceId)
    if (res.success) {
      const sRes = await getServiceAction(serviceId)
      if (sRes.success) setService(sRes.data)
    }
    setSaving(false)
  }

  if (!open) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[600px] sm:max-w-[600px] bg-adu-background p-0 flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-adu-text-muted">Loading Operating Profile…</p>
          </div>
        ) : !service ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-adu-text-muted">Service not found.</p>
          </div>
        ) : (
          <>
            <SheetHeader className="px-8 pt-8 pb-6 border-b border-adu-border bg-adu-surface">
              <SheetTitle className="text-[1.5rem] font-light text-adu-text tracking-tight">{service.name}</SheetTitle>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-caption2 uppercase tracking-widest text-adu-periwinkle font-semibold bg-adu-periwinkle/10 px-2 py-0.5 rounded-[20px]">
                  {service.category?.name || "Uncategorized"}
                </span>
                <span className="text-caption text-adu-text-secondary">{service.durationMinutes} min</span>
                <span className="text-caption text-adu-text-secondary"><CurrencyDisplay amount={Number(service.price).toLocaleString("en-IN")} /></span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-10">
              
              {/* DELIVERY */}
              <section className="space-y-4">
                <h3 className="text-micro font-semibold text-adu-text/30 uppercase tracking-widest pb-2 border-b border-adu-border">Delivery</h3>
                
                <div className="flex flex-col gap-6">
                  {/* Eligible staff */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-caption text-adu-text-secondary font-medium">Eligible staff</p>
                      <Button onClick={handleAssignAllStaff} disabled={saving} className="text-micro text-adu-periwinkle transition-colors">Assign to All</Button> </div> {service.staffServices?.length === 0 ? ( <p className="text-caption /40 italic mb-4">No staff assigned</p> ) : ( <div className="flex flex-wrap gap-2 mb-4"> {service.staffServices?.map((ss: any) => ( <div key={ss.staff.id} className="flex items-center gap-2 bg-adu-surface px-3 py-1.5 border border-adu-border"> <div className="w-5 h-5 bg-adu-surface flex items-center justify-center text-micro font-medium"> {ss.staff.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()} </div> <span className="text-caption2">{ss.staff.displayName || ss.staff.fullName}</span> <Button onClick={() => handleRemoveStaff(ss.staff.id)} className="text-caption2 text-adu-critical/60 hover:text-adu-critical ml-1">&times;</Button> </div> ))} </div> )} <div className="flex gap-2"> <div className="flex-1"> <Select value={newStaffId} onValueChange={(val) => setNewStaffId(val || "")}> <SelectTrigger className="h-10 bg-transparent border border-adu-border rounded-[20px] text-caption2"> <SelectValue placeholder="Add specific staff..."> {newStaffId === "none" ? "Add specific staff..." : teamMembers.find(tm => tm.id === newStaffId)?.displayName || teamMembers.find(tm => tm.id === newStaffId)?.fullName || "Add specific staff..."} </SelectValue> </SelectTrigger> <SelectContent className="bg-adu-background border border-adu-border rounded-[20px] shadow-xl max-h-64"> <SelectItem value="none">Add specific staff...</SelectItem> {teamMembers.filter(tm => !service.staffServices?.find((ss: any) => ss.staff.id === tm.id)).map(tm => ( <SelectItem key={tm.id} value={tm.id}>{tm.displayName || tm.fullName}</SelectItem> ))} </SelectContent> </Select> </div> <Button onClick={handleAddStaff} disabled={saving || newStaffId === "none"} className="hover:bg-gray-200 text-caption2 uppercase tracking-widest font-semibold">Add</Button> </div> </div> {/* Required Resources */} <div> <p className="text-caption /60 font-medium mb-3">Required Resources</p> <div className="p-4 bg-transparent border border-adu-border"> <p className="text-caption /40 italic">None configured</p> </div> </div> </div> </section> {/* CONSUMPTION */} <section className="space-y-4"> <h3 className="text-micro font-semibold /30 uppercase tracking-widest pb-2 border-b border-adu-border">Inventory Consumption</h3> <div className="border border-adu-border bg-transparent"> {consumption.length === 0 ? ( <div className="p-6 text-center border-b border-adu-border"> <p className="text-caption /40 italic">No products consumed during this service.</p> </div> ) : ( <div className="divide-y divide-white/[0.04]"> {consumption.map((c, i) => { const product = products.find(p => p.id === c.productId); return ( <div key={i} className="p-4 flex items-center justify-between hover:bg-adu-surface-hover transition-colors"> <div> <p className="text-caption font-medium">{product?.name || "Unknown Product"}</p> <p className="text-micro">~<CurrencyDisplay amount={product ? (Number(product.costPrice) * parseFloat(c.quantity)).toFixed(2) : 0} /></p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-caption text-adu-text">{c.quantity} {product?.unitOfMeasure || "unit"}</span>
                              <Button onClick={() => removeConsumption(i)} className="text-micro uppercase tracking-widest font-semibold text-adu-critical/60 hover:text-adu-critical transition-colors">Remove</Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  
                  <div className="p-4 flex gap-3 items-end">
                    <div className="flex-1">
                      <label className="text-micro text-adu-text-muted uppercase tracking-widest mb-2 block">Product</label>
                      <Select value={newProductId} onValueChange={(val) => setNewProductId(val || "")}>
                        <SelectTrigger className="h-10 bg-transparent border border-adu-border text-adu-text rounded-[20px] text-caption2">
                          <SelectValue placeholder="Select product...">
                            {newProductId === "none" ? "Select product..." : products.find(p => p.id === newProductId)?.name || "Select product..."}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-adu-background border border-adu-border rounded-[20px] shadow-xl max-h-64">
                          <SelectItem value="none">Select product...</SelectItem>
                          {products.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name} ({p.unitOfMeasure})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-24">
                      <label className="text-micro text-adu-text-muted uppercase tracking-widest mb-2 block">Quantity</label>
                      <Input 
                        type="number" 
                        value={newQuantity} 
                        onChange={e => setNewQuantity(e.target.value)} 
                        className="h-10 bg-transparent border border-adu-border text-adu-text rounded-[20px] text-caption2 text-center" 
                      />
                    </div>
                    <Button onClick={addConsumption} disabled={newProductId === "none" || !newQuantity} className="hover:bg-gray-200 text-caption2 uppercase tracking-widest font-semibold">Add</Button> </div> </div> </section> {/* CUSTOMER JOURNEY */} <section className="space-y-4"> <h3 className="text-micro font-semibold /30 uppercase tracking-widest pb-2 border-b border-adu-border">Guest</h3> <div className="grid grid-cols-2 gap-6"> <div> <label className="text-micro /60 font-medium mb-3 block">Recommended Rebook</label> <div className="flex items-center gap-3"> <Input type="number" value={rebookWeeks} onChange={e => setRebookWeeks(e.target.value)} 
                        placeholder="e.g. 6"
                        className="h-10 bg-transparent border border-adu-border text-adu-text rounded-[20px] text-caption flex-1" 
                      />
                      <span className="text-caption text-adu-text-muted w-12">weeks</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-micro text-adu-text-secondary font-medium mb-3 block">Membership Eligible</label>
                    <div className="h-10 bg-transparent border border-adu-border rounded-[20px] flex items-center px-4">
                      <p className="text-caption text-adu-text-secondary">Yes (Default)</p>
                    </div>
                  </div>
                </div>
              </section>

            </div>

            <div className="px-8 py-4 border-t border-adu-border bg-adu-background flex gap-3">
              <Button onClick={() => onOpenChange(false)} variant="outline" className="flex-1 rounded-[20px] h-11 border-adu-border text-caption">Cancel</Button>
              <ActionButton onClick={handleSave} disabled={saving} className="flex-1 bg-adu-periwinkle text-adu-text-inverse text-caption font-semibold">Save Profile</ActionButton>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
