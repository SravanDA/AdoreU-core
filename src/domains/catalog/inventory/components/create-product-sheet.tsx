"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createProductAction } from "../actions/inventory.actions"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

interface CreateProductSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function CreateProductSheet({ open, onOpenChange, onSuccess }: CreateProductSheetProps) {
  const [saving, setSaving] = useState(false)
  
  // Basic Info
  const [name, setName] = useState("")
  const [brand, setBrand] = useState("")
  const [type, setType] = useState<"retail"|"consumable">("retail")
  const [description, setDescription] = useState("")
  
  // Pricing
  const [price, setPrice] = useState("")
  const [specialPrice, setSpecialPrice] = useState("")
  const [costPrice, setCostPrice] = useState("")
  
  // Inventory
  const [sku, setSku] = useState("")
  const [barcode, setBarcode] = useState("")
  const [supplier, setSupplier] = useState("")
  const [trackInventory, setTrackInventory] = useState(true)
  const [initialStock, setInitialStock] = useState("")
  const [commissionEnabled, setCommissionEnabled] = useState(true)

  useEffect(() => {
    if (!open) {
      setName("")
      setBrand("")
      setType("retail")
      setDescription("")
      setPrice("")
      setSpecialPrice("")
      setCostPrice("")
      setSku("")
      setBarcode("")
      setSupplier("")
      setTrackInventory(true)
      setInitialStock("")
      setCommissionEnabled(true)
    }
  }, [open])

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Product name is required")
      return
    }
    if (!price || isNaN(Number(price))) {
      toast.error("Valid retail price is required")
      return
    }

    setSaving(true)
    const res = await createProductAction({
      name,
      brand: brand || undefined,
      type,
      description: description || undefined,
      price: Number(price),
      specialPrice: specialPrice ? Number(specialPrice) : undefined,
      costPrice: costPrice ? Number(costPrice) : undefined,
      sku: sku || undefined,
      barcode: barcode || undefined,
      supplier: supplier || undefined,
      trackInventory,
      commissionEnabled,
      initialStock: initialStock ? Number(initialStock) : undefined,
    })
    
    setSaving(false)
    if (res.success) {
      toast.success("Product added successfully")
      onOpenChange(false)
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to add product")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background border-l border-white/15 text-white sm:max-w-md w-[400px] flex flex-col p-0">
        <div className="p-6 pb-4 border-b border-white/15">
          <SheetTitle className="text-lg font-semibold text-white">Add New Product</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="basic" className="w-full h-full flex flex-col">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-3 bg-white/[0.04]">
                <TabsTrigger value="basic">Basic</TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="inventory">Inventory</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="basic" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Product Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Argan Oil Shampoo" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Brand</Label>
                <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Moroccanoil" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Product Type</Label>
                <Select value={type} onValueChange={(val: any) => setType(val)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/15">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retail">Retail (for sale)</SelectItem>
                    <SelectItem value="consumable">Consumable (for internal use)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Description</Label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} className="bg-white/[0.04] border-white/15 resize-none h-24" />
              </div>
            </TabsContent>

            <TabsContent value="pricing" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Retail Price *</Label>
                <Input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Special Price</Label>
                <Input type="number" step="0.01" value={specialPrice} onChange={(e) => setSpecialPrice(e.target.value)} placeholder="0.00" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Supply Price (Cost)</Label>
                <Input type="number" step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="0.00" className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="flex items-center justify-between p-3 mt-4 border border-white/15 rounded-[20px] bg-white/[0.02]">
                <div className="space-y-0.5">
                  <Label className="text-sm">Enable Commission</Label>
                  <p className="text-xs text-adu-text-muted">Team Member earns commission on this item</p>
                </div>
                <input type="checkbox" checked={commissionEnabled} onChange={(e) => setCommissionEnabled(e.target.checked)} className="h-4 w-4 rounded border-white/[0.16] bg-black/50 accent-white" />
              </div>
            </TabsContent>

            <TabsContent value="inventory" className="p-6 space-y-4 outline-none">
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">SKU</Label>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Barcode</Label>
                <Input value={barcode} onChange={(e) => setBarcode(e.target.value)} className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-adu-text-muted">Supplier</Label>
                <Input value={supplier} onChange={(e) => setSupplier(e.target.value)} className="bg-white/[0.04] border-white/15" />
              </div>
              <div className="flex items-center justify-between p-3 mt-2 border border-white/15 rounded-[20px] bg-white/[0.02]">
                <div className="space-y-0.5">
                  <Label className="text-sm">Track Inventory</Label>
                  <p className="text-xs text-adu-text-muted">Monitor stock levels</p>
                </div>
                <input type="checkbox" checked={trackInventory} onChange={(e) => setTrackInventory(e.target.checked)} className="h-4 w-4 rounded border-white/[0.16] bg-black/50 accent-white" />
              </div>
              {trackInventory && (
                <div className="space-y-1 pt-2 border-t border-white/15">
                  <Label className="text-xs text-adu-text-muted">Initial Stock on Hand</Label>
                  <Input type="number" value={initialStock} onChange={(e) => setInitialStock(e.target.value)} placeholder="0" className="bg-white/[0.04] border-white/15" />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="p-6 border-t border-white/15 flex justify-end gap-3 bg-adu-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-white/15 text-white hover:bg-white/[0.04]">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !name.trim() || !price || isNaN(Number(price))} className="bg-white hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"> {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {saving ? "Saving..." : "Save Product"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
