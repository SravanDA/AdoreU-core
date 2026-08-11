"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createPurchaseOrderAction, listProductsAction } from "../actions/inventory.actions"
import { toast } from "sonner"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CurrencyDisplay } from "@/components/ui/currency-display"

interface CreatePurchaseOrderSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

interface LineItem {
  id: string
  productId: string
  productName: string
  quantityOrdered: number
  unitCost: number
}

export function CreatePurchaseOrderSheet({ open, onOpenChange, onSuccess }: CreatePurchaseOrderSheetProps) {
  const [saving, setSaving] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  
  // Basic Info
  const [supplierName, setSupplierName] = useState("")
  const [orderNumber, setOrderNumber] = useState("")
  const [expectedDate, setExpectedDate] = useState("")
  const [notes, setNotes] = useState("")
  
  // Line items
  const [items, setItems] = useState<LineItem[]>([])
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  
  useEffect(() => {
    if (open) {
      // Auto-generate a simple order number
      setOrderNumber(`PO-${Math.floor(10000 + Math.random() * 90000)}`)
      fetchProducts()
    } else {
      setSupplierName("")
      setOrderNumber("")
      setExpectedDate("")
      setNotes("")
      setItems([])
      setSelectedProductId("")
    }
  }, [open])

  const fetchProducts = async () => {
    const res = await listProductsAction()
    if (res.success && res.data) {
      setProducts(res.data as any[])
    }
  }

  const handleAddItem = () => {
    if (!selectedProductId) return
    const product = products.find(p => p.id === selectedProductId)
    if (!product) return
    
    // Don't add duplicate products, just increment
    const existing = items.find(i => i.productId === selectedProductId)
    if (existing) {
      setItems(items.map(i => i.productId === selectedProductId ? { ...i, quantityOrdered: i.quantityOrdered + 1 } : i))
    } else {
      setItems([
        ...items, 
        { 
          id: Math.random().toString(), 
          productId: selectedProductId, 
          productName: product.name,
          quantityOrdered: 1, 
          unitCost: Number(product.costPrice || product.price || 0) 
        }
      ])
    }
    setSelectedProductId("")
  }

  const updateItem = (id: string, field: keyof LineItem, value: number) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i))
  }

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id))
  }

  const totalAmount = items.reduce((sum, item) => sum + (item.quantityOrdered * item.unitCost), 0)

  const handleSave = async () => {
    if (!supplierName.trim()) {
      toast.error("Supplier name is required")
      return
    }
    if (!orderNumber.trim()) {
      toast.error("Order number is required")
      return
    }
    if (items.length === 0) {
      toast.error("Add at least one item to the order")
      return
    }

    setSaving(true)
    const res = await createPurchaseOrderAction({
      supplierName,
      orderNumber,
      expectedDate: expectedDate ? new Date(expectedDate).toISOString() : undefined,
      notes: notes || undefined,
      items: items.map(i => ({
        productId: i.productId,
        quantityOrdered: i.quantityOrdered,
        unitCost: i.unitCost
      })),
    })
    
    setSaving(false)
    if (res.success) {
      toast.success("Purchase order created as draft")
      onOpenChange(false)
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to create purchase order")
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-xl w-[600px] flex flex-col p-0 border-l border-adu-border">
        <div className="p-6 pb-4 border-b border-adu-border">
          <SheetTitle className="text-lg font-medium text-adu-text">Create Purchase Order</SheetTitle>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-adu-text uppercase tracking-tight">Order Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Supplier Name</Label>
                  <Input 
                    value={supplierName} 
                    onChange={e => setSupplierName(e.target.value)} 
                    placeholder="e.g. L'Oreal Professional" 
                    className="bg-adu-surface border-adu-border text-adu-text"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Order Number</Label>
                  <Input 
                    value={orderNumber} 
                    onChange={e => setOrderNumber(e.target.value)} 
                    className="bg-adu-surface border-adu-border text-adu-text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expected Date</Label>
                  <Input 
                    type="date"
                    value={expectedDate} 
                    onChange={e => setExpectedDate(e.target.value)} 
                    className="bg-adu-surface border-adu-border text-adu-text"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  placeholder="Optional notes for this order"
                  className="bg-adu-surface border-adu-border text-adu-text resize-none h-20"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-adu-border">
              <h3 className="text-sm font-medium text-adu-text uppercase tracking-tight">Order Items</h3>
              
              <div className="flex gap-2">
                <div className="flex-1">
                  <Select value={selectedProductId} onValueChange={(val: any) => setSelectedProductId(val)}>
                    <SelectTrigger className="w-full bg-adu-surface border-adu-border text-adu-text">
                      <SelectValue placeholder="Select product..." />
                    </SelectTrigger>
                    <SelectContent className="bg-adu-surface border-adu-border text-adu-text max-h-[300px]">
                      {products.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAddItem} variant="outline" className="border-adu-border text-adu-text hover:bg-adu-surface-hover">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {items.length > 0 && (
                <div className="border border-adu-border rounded-[12px] overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-adu-surface border-b border-adu-border">
                      <tr>
                        <th className="text-left font-medium text-adu-text-secondary py-2 px-3">Product</th>
                        <th className="text-right font-medium text-adu-text-secondary py-2 px-3 w-20">Qty</th>
                        <th className="text-right font-medium text-adu-text-secondary py-2 px-3 w-24">Unit Cost</th>
                        <th className="text-right font-medium text-adu-text-secondary py-2 px-3 w-24">Total</th>
                        <th className="w-6"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-adu-border">
                      {items.map((item) => (
                        <tr key={item.id} className="bg-adu-background">
                          <td className="py-2 px-3">
                            <span className="font-medium text-adu-text truncate block max-w-[180px]">{item.productName}</span>
                          </td>
                          <td className="py-2 px-3 text-right">
                            <Input 
                              type="number" 
                              min="1"
                              value={item.quantityOrdered}
                              onChange={e => updateItem(item.id, 'quantityOrdered', Number(e.target.value))}
                              className="h-7 w-8 px-1 text-right bg-adu-surface border-adu-border text-adu-text ml-auto"
                            />
                          </td>
                          <td className="py-2 px-3 text-right">
                            <Input 
                              type="number" 
                              min="0"
                              step="0.01"
                              value={item.unitCost}
                              onChange={e => updateItem(item.id, 'unitCost', Number(e.target.value))}
                              className="h-7 w-20 px-1 text-right bg-adu-surface border-adu-border text-adu-text ml-auto"
                            />
                          </td>
                          <td className="py-2 px-3 text-right font-medium text-adu-text">
                            <CurrencyDisplay amount={item.quantityOrdered * item.unitCost} />
                          </td>
                          <td className="py-2 px-2 text-center">
                            <Button variant="ghost" size="icon" className="h-10 w-10 text-adu-critical/70 hover:text-adu-critical/70 hover:bg-adu-critical/10/10" onClick={() => removeItem(item.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="bg-adu-surface p-3 border-t border-adu-border flex justify-between items-center">
                    <span className="font-medium text-adu-text text-sm">Total</span>
                    <CurrencyDisplay amount={totalAmount} className="font-medium text-adu-text text-lg" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-adu-border bg-adu-surface flex justify-end gap-3">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-adu-text hover:bg-adu-surface-hover">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || items.length === 0} className="bg-adu-neon text-foreground hover:bg-adu-neon-muted hover:text-white border-none  font-medium rounded-[12px] px-6">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Save as Draft
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
