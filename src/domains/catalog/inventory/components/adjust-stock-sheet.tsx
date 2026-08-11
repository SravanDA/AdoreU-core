"use client"

import { useState } from "react"
import { toast } from "sonner"
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription,
  SheetFooter
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { adjustStockAction } from "../actions/inventory.actions"

interface AdjustStockSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: any
  onSuccess: () => void
}

export function AdjustStockSheet({ open, onOpenChange, product, onSuccess }: AdjustStockSheetProps) {
  const [loading, setLoading] = useState(false)
  const [adjustmentType, setAdjustmentType] = useState<"adjustment" | "damage" | "return">("adjustment")
  const [quantity, setQuantity] = useState("")
  const [reason, setReason] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quantity || isNaN(Number(quantity))) {
      toast.error("Please enter a valid quantity")
      return
    }

    setLoading(true)
    const res = await adjustStockAction({
      productId: product.id,
      quantity: Number(quantity),
      type: adjustmentType,
      reason
    })

    setLoading(false)
    if (res.success) {
      toast.success("Stock adjusted successfully")
      onSuccess()
      onOpenChange(false)
      setQuantity("")
      setReason("")
    } else {
      toast.error((res as any).error || "Failed to adjust stock")
    }
  }

  if (!product) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[400px] sm:w-[540px] bg-adu-background border-l border-adu-border p-0 flex flex-col">
        <div className="p-6 border-b border-adu-border">
          <SheetHeader>
            <SheetTitle className="text-base font-medium text-adu-text">Adjust Stock</SheetTitle>
            <SheetDescription className="text-adu-text-secondary">
              Update inventory levels for {product.name}
            </SheetDescription>
          </SheetHeader>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          <div>
            <Label className="text-sm font-medium text-adu-text">Current Stock</Label>
            <div className="mt-1 p-3 bg-adu-surface border border-adu-border rounded-[8px] text-adu-text">
              {Number(product.inventoryItem?.currentStock || 0)} {product.inventoryItem?.unit || "units"}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-adu-text">Adjustment Type</Label>
            <select
              value={adjustmentType}
              onChange={(e) => setAdjustmentType(e.target.value as any)}
              className="mt-1 block w-full bg-adu-surface border border-adu-border rounded-[8px] p-2.5 text-adu-text focus:outline-none focus:ring-1 focus:ring-adu-neon"
            >
              <option value="adjustment">Manual Adjustment (+/-)</option>
              <option value="damage">Damage / Waste (-)</option>
              <option value="return">Return to Supplier (-)</option>
            </select>
          </div>

          <div>
            <Label className="text-sm font-medium text-adu-text">Quantity (use negative for reduction)</Label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. -2 or 5"
              className="mt-1 bg-adu-surface border-adu-border text-adu-text"
              required
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-adu-text">Reason (Optional)</Label>
            <Input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is this stock being adjusted?"
              className="mt-1 bg-adu-surface border-adu-border text-adu-text"
            />
          </div>
        </form>

        <SheetFooter className="p-6 border-t border-adu-border bg-adu-tint/[0.06]">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} className="bg-transparent text-adu-text border-adu-border">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading} className="bg-adu-surface text-adu-text-inverse hover:bg-adu-surface/90 font-medium">
            {loading ? "Saving..." : "Save Adjustment"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
