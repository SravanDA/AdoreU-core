"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { CloseButton } from "@/components/ui/close-button"
import { Button } from "@/components/ui/button"

export interface PosDiscountModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentTotal: number
  eligibleTotal: number
  loyaltyPreview?: { isEligible: boolean; pointsAvailable: number; maxDiscountValue: number } | null
  onApply: (type: "fixed" | "percentage" | "points", value: number, applyToServiceCharges: boolean) => void
}

export function PosDiscountModal({ open, onOpenChange, currentTotal, eligibleTotal, loyaltyPreview, onApply }: PosDiscountModalProps) {
  const [type, setType] = useState<"fixed" | "percentage" | "points">("percentage")
  const [value, setValue] = useState("0")
  const [applyToServiceCharges, setApplyToServiceCharges] = useState(false)

  const numValue = parseFloat(value) || 0
  const discountAmount = type === "percentage" ? (eligibleTotal * numValue) / 100 
    : type === "points" && loyaltyPreview ? numValue * (loyaltyPreview.maxDiscountValue / loyaltyPreview.pointsAvailable)
    : numValue
  const newTotal = Math.max(0, currentTotal - discountAmount)
  const isInvalid = discountAmount > eligibleTotal || (type === "points" && numValue > (loyaltyPreview?.pointsAvailable || 0))

  const handleApply = () => {
    if (isInvalid) return;
    onApply(type, numValue, applyToServiceCharges)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-adu-background border-adu-border text-adu-text max-w-md p-0 overflow-hidden hide-close-button">
        
        {/* Custom close button */}
        <CloseButton onClick={() => onOpenChange(false)} className="absolute top-4 right-4 z-10" />

        <div className="p-6">
          <DialogHeader className="text-left mb-6">
            <DialogTitle className="text-base font-medium text-adu-text">Add cart discount</DialogTitle>
            <DialogDescription className="text-sm text-adu-text-secondary mt-1.5">
              Taxes and service charges will be recalculated after the discount has been applied.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label className="text-caption font-medium text-adu-text mb-2 block">Amount</Label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-adu-text-secondary">
                    {type === "percentage" ? "%" : type === "points" ? "pts" : "₹"}
                  </div>
                  <Input 
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="pl-8 bg-transparent border-adu-border focus-visible:ring-1 focus-visible:ring-white/[0.2] h-11 text-subheading"
                  />
                </div>
                <div className="flex items-center h-11 p-1 rounded-[12px] border border-adu-border bg-adu-surface">
                  <Button
                    onClick={() => setType("fixed")}
                    className={cn(
                      "flex items-center justify-center w-8 h-full rounded transition-colors text-body",
                      type === "fixed" ? "bg-foreground/[0.1] text-adu-text" : "text-adu-text-secondary hover:text-adu-text"
                    )}
                  >
                    ₹
                  </Button>
                  <Button
                    onClick={() => setType("percentage")}
                    className={cn(
                      "flex items-center justify-center w-8 h-full rounded transition-colors text-body",
                      type === "percentage" ? "bg-foreground/[0.1] text-adu-text" : "text-adu-text-secondary hover:text-adu-text"
                    )}
                  >
                    %
                  </Button>
                  {loyaltyPreview?.isEligible && (
                    <Button
                      onClick={() => setType("points")}
                      className={cn(
                        "flex items-center justify-center w-8 h-full rounded transition-colors text-body",
                        type === "points" ? "bg-foreground/[0.1] text-adu-text" : "text-adu-text-secondary hover:text-adu-text"
                      )}
                      title="Points"
                    >
                      ✨
                    </Button>
                  )}
                </div>
              </div>
              {isInvalid && (
                <p className="text-adu-critical/70 text-caption mt-2">Discount amount exceeds the total for eligible services and products. Packages cannot be discounted.</p>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <input 
                type="checkbox"
                id="apply-service-charge" 
                checked={applyToServiceCharges}
                onChange={(e) => setApplyToServiceCharges(e.target.checked)}
                className="w-4 h-4 rounded border-adu-border accent-white"
              />
              <label
                htmlFor="apply-service-charge"
                className="text-body text-adu-text cursor-pointer select-none"
              >
                Apply discount to service charges
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 bg-adu-surface border-t border-adu-border">
          <div className="flex flex-col">
            <span className="text-caption text-adu-text-secondary mb-0.5">Total after discount</span>
            <span className="text-[17px] font-medium text-adu-text">
              <CurrencyDisplay amount={newTotal} />
            </span>
          </div>
          <Button 
            onClick={handleApply}
            disabled={isInvalid || discountAmount <= 0}
            className="font-medium text-body hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed !"
          >
            Add
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
