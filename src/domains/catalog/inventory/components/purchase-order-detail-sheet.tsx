"use client"

import * as React from "react"
import { useState, useEffect, useCallback } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { 
  getPurchaseOrderAction, 
  markPurchaseOrderAsOrderedAction, 
  receivePurchaseOrderItemsAction, 
  cancelPurchaseOrderAction 
} from "../actions/inventory.actions"
import { toast } from "sonner"
import { Loader2, PackageOpen, Check, X, Send } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { format } from "date-fns"

interface PurchaseOrderDetailSheetProps {
  orderId: string | null
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function PurchaseOrderDetailSheet({ orderId, onOpenChange, onSuccess }: PurchaseOrderDetailSheetProps) {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [order, setOrder] = useState<any>(null)
  
  // Receive mode state
  const [isReceiving, setIsReceiving] = useState(false)
  const [receiveQuantities, setReceiveQuantities] = useState<Record<string, number>>({})

  const loadOrder = useCallback(async () => {
    if (!orderId) return
    setLoading(true)
    const res = await getPurchaseOrderAction(orderId)
    if (res.success && res.data) {
      setOrder(res.data)
      
      // Initialize receive quantities
      const initial: Record<string, number> = {}
      ;(res.data as any).items.forEach((item: any) => {
        initial[item.productId] = Math.max(0, item.quantityOrdered - item.quantityReceived)
      })
      setReceiveQuantities(initial)
    }
    setLoading(false)
  }, [orderId])

  useEffect(() => {
    if (orderId) {
      loadOrder()
    } else {
      setOrder(null)
      setIsReceiving(false)
    }
  }, [orderId, loadOrder])

  const handleMarkOrdered = async () => {
    if (!orderId) return
    setSaving(true)
    const res = await markPurchaseOrderAsOrderedAction(orderId)
    setSaving(false)
    if (res.success) {
      toast.success("Order marked as sent to supplier")
      loadOrder()
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to update order")
    }
  }

  const handleCancel = async () => {
    if (!orderId) return
    if (!confirm("Are you sure you want to cancel this order?")) return
    setSaving(true)
    const res = await cancelPurchaseOrderAction(orderId)
    setSaving(false)
    if (res.success) {
      toast.success("Order cancelled")
      loadOrder()
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to cancel order")
    }
  }

  const handleReceiveItems = async () => {
    if (!orderId) return
    
    // Build items array
    const itemsToReceive = Object.entries(receiveQuantities)
      .map(([productId, qty]) => ({ productId, quantityReceived: qty }))
      .filter(i => i.quantityReceived > 0)
      
    if (itemsToReceive.length === 0) {
      toast.error("Please enter at least one item quantity to receive")
      return
    }

    setSaving(true)
    const res = await receivePurchaseOrderItemsAction(orderId, { items: itemsToReceive })
    setSaving(false)
    
    if (res.success) {
      toast.success("Items received and inventory updated")
      setIsReceiving(false)
      loadOrder()
      if (onSuccess) onSuccess()
    } else {
      toast.error(res.error || "Failed to receive items")
    }
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "draft": return { status: "draft", label: "Draft" }
      case "ordered": return { status: "booked", label: "Ordered" }
      case "partially_received": return { status: "pending", label: "Partially Received" }
      case "received": return { status: "completed", label: "Received" }
      case "cancelled": return { status: "cancelled", label: "Cancelled" }
      default: return { status: "draft", label: status }
    }
  }

  if (!order) {
    return (
      <Sheet open={!!orderId} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-xl w-[600px] flex items-center justify-center border-l border-adu-border">
          <Loader2 className="w-6 h-6 animate-spin text-adu-text-muted" />
        </SheetContent>
      </Sheet>
    )
  }

  const statusConfig = getStatusConfig(order.status)
  const canOrder = order.status === "draft"
  const canReceive = order.status === "ordered" || order.status === "partially_received"
  const canCancel = order.status === "draft" || order.status === "ordered"

  return (
    <Sheet open={!!orderId} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="bg-adu-background text-adu-text sm:max-w-2xl w-[700px] flex flex-col p-0 border-l border-adu-border">
        <div className="p-6 pb-4 border-b border-adu-border flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <SheetTitle className="text-base font-medium text-adu-text">{order.supplierName}</SheetTitle>
              <StatusBadge status={statusConfig.status} label={statusConfig.label} />
            </div>
            <p className="text-sm text-adu-text-secondary">Order #{order.orderNumber} • Created {format(new Date(order.createdAt), "MMM d, yyyy")}</p>
          </div>
          
          <div className="flex gap-2">
            {!isReceiving && canCancel && (
              <Button variant="outline" size="sm" onClick={handleCancel} disabled={saving} className="border-adu-critical/30 text-adu-critical/70 hover:bg-adu-critical/10/10">
                Cancel Order
              </Button>
            )}
            {!isReceiving && canOrder && (
              <Button size="sm" onClick={handleMarkOrdered} disabled={saving} className="bg-adu-neon text-foreground hover:bg-adu-neon-muted hover:text-white">
                <Send className="w-3.5 h-3.5 mr-2" />
                Mark Ordered
              </Button>
            )}
            {!isReceiving && canReceive && (
              <Button size="sm" onClick={() => setIsReceiving(true)} disabled={saving} className="bg-adu-success text-foreground hover:bg-adu-success">
                <PackageOpen className="w-3.5 h-3.5 mr-2" />
                Receive Items
              </Button>
            )}
            
            {isReceiving && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setIsReceiving(false)} disabled={saving}>
                  Cancel Receiving
                </Button>
                <Button size="sm" onClick={handleReceiveItems} disabled={saving} className="bg-adu-success text-foreground hover:bg-adu-success">
                  {saving ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Check className="w-3.5 h-3.5 mr-2" />}
                  Confirm Receipt
                </Button>
              </>
            )}
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto bg-adu-surface/30">
          <div className="p-6 space-y-8">
            
            {/* Details Grid */}
            <div className="grid grid-cols-3 gap-6 bg-adu-surface p-5 rounded-[16px] border border-adu-border">
              <div>
                <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Expected Date</p>
                <p className="text-sm font-medium">{order.expectedDate ? format(new Date(order.expectedDate), "MMM d, yyyy") : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Total Amount</p>
                <CurrencyDisplay amount={Number(order.totalAmount)} className="text-sm font-medium" />
              </div>
              <div>
                <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Items</p>
                <p className="text-sm font-medium">{order.items.length}</p>
              </div>
              {order.notes && (
                <div className="col-span-3 pt-3 border-t border-adu-border mt-1">
                  <p className="text-xs text-adu-text-muted uppercase tracking-tight mb-1">Notes</p>
                  <p className="text-sm">{order.notes}</p>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div>
              <h3 className="text-sm font-medium text-adu-text uppercase tracking-tight mb-4">Order Items</h3>
              
              <div className="border border-adu-border rounded-[16px] overflow-hidden bg-adu-surface">
                <table className="w-full text-sm">
                  <thead className="bg-adu-background border-b border-adu-border">
                    <tr>
                      <th className="text-left font-medium text-adu-text-secondary py-3 px-4">Product</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4">Ordered</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4">Received</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4">Unit Cost</th>
                      <th className="text-right font-medium text-adu-text-secondary py-3 px-4">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-adu-border">
                    {order.items.map((item: any) => {
                      const remaining = item.quantityOrdered - item.quantityReceived
                      
                      return (
                        <tr key={item.id} className={isReceiving && remaining > 0 ? "bg-adu-accent/5" : ""}>
                          <td className="py-3 px-4">
                            <span className="font-medium text-adu-text block">{item.product.name}</span>
                            <span className="text-xs text-adu-text-muted">{item.product.sku || "No SKU"}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-medium">{item.quantityOrdered}</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isReceiving && remaining > 0 ? (
                              <div className="flex items-center justify-end gap-2">
                                <span className="text-xs text-adu-text-muted">{item.quantityReceived} +</span>
                                <Input 
                                  type="number" 
                                  min="0"
                                  max={remaining}
                                  value={receiveQuantities[item.productId] ?? 0}
                                  onChange={e => setReceiveQuantities(prev => ({ ...prev, [item.productId]: Number(e.target.value) }))}
                                  className="h-8 w-8 px-2 text-right bg-adu-neon text-white border-transparent border-adu-accent/50 text-adu-text "
                                />
                              </div>
                            ) : (
                              <span className="font-medium text-adu-success">{item.quantityReceived}</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-adu-text-secondary">
                            <CurrencyDisplay amount={Number(item.unitCost)} />
                          </td>
                          <td className="py-3 px-4 text-right font-medium">
                            <CurrencyDisplay amount={Number(item.unitCost) * item.quantityOrdered} />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
