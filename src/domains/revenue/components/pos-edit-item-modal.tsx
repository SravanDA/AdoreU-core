"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Minus, Plus, Trash2, ChevronDown } from "lucide-react"
import { CloseButton } from "@/components/ui/close-button"

export interface CartItemDiscount {
  type: "none" | "fixed" | "percentage"
  value: number
}

interface PosEditItemModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: {
    id: string
    name: string
    price: number
    quantity: number
    staffId?: string
    discount?: CartItemDiscount
  } | null
  staffList: any[]
  onApply: (updated: { price: number; quantity: number; staffId?: string; discount?: CartItemDiscount }) => void
  onRemove: () => void
}

export function PosEditItemModal({
  open,
  onOpenChange,
  item,
  staffList,
  onApply,
  onRemove
}: PosEditItemModalProps) {
  const [price, setPrice] = useState("0")
  const [quantity, setQuantity] = useState(1)
  const [staffId, setStaffId] = useState("")
  // Keep discount simple for now: either a percentage or fixed amount
  const [discountType, setDiscountType] = useState<"none" | "fixed" | "percentage">("fixed")
  const [discountValue, setDiscountValue] = useState("0")

  useEffect(() => {
    if (item && open) {
      setPrice(item.price.toString())
      setQuantity(item.quantity)
      setStaffId(item.staffId || "")
      setDiscountType(item.discount?.type && item.discount.type !== "none" ? item.discount.type : "fixed")
      setDiscountValue(item.discount?.value?.toString() || "0")
    }
  }, [item, open])

  if (!item) return null

  const parsedPrice = parseFloat(price) || 0
  const parsedDiscount = parseFloat(discountValue) || 0
  
  let itemTotal = parsedPrice * quantity
  if (discountType === "fixed") {
    itemTotal = Math.max(0, itemTotal - parsedDiscount)
  } else if (discountType === "percentage") {
    itemTotal = Math.max(0, itemTotal - (itemTotal * (parsedDiscount / 100)))
  }

  const handleApply = () => {
    onApply({
      price: parsedPrice,
      quantity,
      staffId: staffId || undefined,
      discount: discountType !== "none" && parsedDiscount > 0 ? { type: discountType, value: parsedDiscount } : undefined
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-adu-background border-adu-border text-adu-text sm:max-w-md p-0 overflow-hidden hide-close-button ">
        <CloseButton onClick={() => onOpenChange(false)} className="absolute top-5 right-5 z-10" />

        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl font-semibold text-adu-text tracking-tight">
            Edit {item.name}
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-6 pb-6 space-y-5">
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label className="text-caption text-adu-text-secondary font-medium">Price</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-muted">₹</span>
                <Input 
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="pl-8 bg-adu-background border border-adu-border h-11 text-subheading"
                />
              </div>
            </div>
            <div className="w-[120px] space-y-2">
              <Label className="text-caption text-adu-text-secondary font-medium">Quantity</Label>
              <div className="flex items-center h-11 bg-adu-background border border-adu-border rounded-[20px] overflow-hidden">
                <Button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="flex-1 h-full flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-8 text-center text-subheading">{quantity}</span>
                <Button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="flex-1 h-full flex items-center justify-center text-adu-text-secondary hover:text-adu-text hover:bg-adu-surface-hover transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-caption text-adu-text-secondary font-medium">Discount</Label>
            <div className="flex gap-2 items-center">
              <div className="flex p-0.5 bg-adu-surface border border-adu-border rounded-[20px]">
                <Button 
                  onClick={() => setDiscountType("percentage")}
                  className={`px-4 h-10 rounded-full text-caption font-medium transition-colors ${discountType === "percentage" ? "bg-adu-neon text-white border-transparent text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"}`}
                >
                  %
                </Button>
                <Button 
                  onClick={() => setDiscountType("fixed")}
                  className={`px-4 h-10 rounded-full text-caption font-medium transition-colors ${discountType === "fixed" ? "bg-adu-neon text-white border-transparent text-adu-text-inverse" : "text-adu-text-secondary hover:text-adu-text"}`}
                >
                  ₹
                </Button>
              </div>
              <Input 
                type="number"
                placeholder="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="flex-1 bg-adu-background border border-adu-border h-11 text-subheading"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-caption text-adu-text-secondary font-medium">Team member</Label>
            <div className="relative">
              <select 
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full h-11 bg-adu-background border border-adu-border rounded-[20px] pl-3 pr-10 text-body text-adu-text outline-none appearance-none cursor-pointer"
              >
                <option value="">No Team Member selected</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-adu-text-secondary pointer-events-none" />
            </div>
          </div>

          <div className="pt-6 mt-2 flex items-center justify-between border-t border-adu-border">
            <div>
              <p className="text-caption text-adu-text-secondary mb-0.5">Item total</p>
              <p className="text-subtitle1 font-semibold text-adu-text">
                <CurrencyDisplay amount={itemTotal} />
              </p>
            </div>
            
            <div className="flex gap-3">
              <Button 
                onClick={() => {
                  onRemove()
                  onOpenChange(false)
                }}
                className="w-12 h-12 flex items-center justify-center rounded-full border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </Button>
              <Button 
                onClick={handleApply}
                className="hover:opacity-90 font-semibold text-subheading !"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
