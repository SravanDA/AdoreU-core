"use client"

import { useState } from "react"
import { Plus, Check, Percent } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Props {
  subtotal: number
  staffName?: string
  currentTip: number
  currentTipType: "none" | "percentage" | "custom"
  currentTipPercent: number
  onSelectTip: (amount: number, type: "none" | "percentage" | "custom", percent: number) => void
}

export function CheckoutTipView({
  subtotal,
  staffName,
  currentTip,
  currentTipType,
  currentTipPercent,
  onSelectTip
}: Props) {
  const tipOptions = [10, 15, 18, 20, 25]
  const [customMode, setCustomMode] = useState<boolean>(currentTipType === "custom")
  const [customType, setCustomType] = useState<"fixed" | "percentage">("fixed")
  const [customValue, setCustomValue] = useState<string>(currentTip > 0 ? currentTip.toString() : "")

  const calculatedCustomAmount = () => {
    const val = parseFloat(customValue) || 0
    if (customType === "percentage") {
      return (subtotal * val) / 100
    }
    return val
  }

  const handleApplyCustom = () => {
    const amt = calculatedCustomAmount()
    onSelectTip(amt, "custom", customType === "percentage" ? parseFloat(customValue) || 0 : 0)
    setCustomMode(false)
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background p-8 overflow-y-auto hide-scrollbar">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground mb-6">
        <span className="text-muted-foreground">Cart</span>
        <span>&gt;</span>
        <span className="text-white font-medium">Tip</span>
        <span>&gt;</span>
        <span>Payment</span>
      </div>

      <h1 className="text-[28px] font-medium text-white tracking-tight mb-2">
        Select tip
      </h1>
      <p className="text-[14px] text-muted-foreground mb-8">
        Add gratuity{staffName ? ` for ${staffName}` : " for the service team"}
      </p>

      {/* Tip Preset Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {/* No Tip */}
        <button
          onClick={() => {
            setCustomMode(false)
            onSelectTip(0, "none", 0)
          }}
          className={cn(
            "flex flex-col items-center justify-center p-4 rounded-[12px] bg-adu-surface transition-all gap-1 h-[95px] border text-left",
            currentTipType === "none" && !customMode
              ? "border-primary bg-primary/10 text-white shadow-sm ring-1 ring-primary/30" 
              : "border-border text-muted-foreground hover:bg-adu-surface-hover hover:text-white"
          )}
        >
          <span className="text-[15px] font-medium">No tip</span>
          <span className="text-[12px] text-muted-foreground">₹0</span>
        </button>

        {/* Percentage Presets */}
        {tipOptions.map((pct) => {
          const tipValue = (subtotal * pct) / 100
          const isSelected = currentTipType === "percentage" && currentTipPercent === pct && !customMode
          return (
            <button
              key={pct}
              onClick={() => {
                setCustomMode(false)
                onSelectTip(tipValue, "percentage", pct)
              }}
              className={cn(
                "flex flex-col items-center justify-center p-4 rounded-[12px] bg-adu-surface transition-all gap-1 h-[95px] border",
                isSelected 
                  ? "border-primary bg-primary/10 text-white shadow-sm ring-1 ring-primary/30" 
                  : "border-border text-muted-foreground hover:bg-adu-surface-hover hover:text-white"
              )}
            >
              <span className={cn("text-[16px] font-medium", isSelected ? "text-white" : "text-white")}>{pct}%</span>
              <span className="text-[13px] text-muted-foreground">
                <CurrencyDisplay amount={tipValue} />
              </span>
            </button>
          )
        })}
      </div>

      {/* Custom Tip Section */}
      <div className="bg-adu-surface rounded-[12px] border border-border p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[14px] font-medium text-white">Custom Tip</span>
          <div className="flex items-center gap-1 bg-adu-surface-hover p-1 rounded-lg border border-border">
            <button
              onClick={() => setCustomType("fixed")}
              className={cn(
                "px-3 py-1 rounded text-[12px] font-medium transition-colors",
                customType === "fixed" ? "bg-white text-black font-semibold" : "text-muted-foreground hover:text-white"
              )}
            >
              ₹ Fixed
            </button>
            <button
              onClick={() => setCustomType("percentage")}
              className={cn(
                "px-3 py-1 rounded text-[12px] font-medium transition-colors",
                customType === "percentage" ? "bg-white text-black font-semibold" : "text-muted-foreground hover:text-white"
              )}
            >
              % Percent
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
              {customType === "fixed" ? "₹" : "%"}
            </div>
            <Input
              type="number"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              placeholder={customType === "fixed" ? "Enter amount in ₹" : "Enter percentage %"}
              className="pl-8 bg-background border-border text-white h-11 text-[15px] focus-visible:ring-1 focus-visible:ring-primary rounded-[8px]"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleApplyCustom()
              }}
            />
          </div>
          <Button
            onClick={handleApplyCustom}
            disabled={!customValue || parseFloat(customValue) <= 0}
            className="h-11 px-5 bg-white text-black hover:bg-gray-200 font-medium rounded-[8px] transition-colors"
          >
            Apply Tip
          </Button>
        </div>

        {customValue && parseFloat(customValue) > 0 && (
          <div className="mt-3 flex items-center justify-between text-[13px] text-muted-foreground pt-2 border-t border-border/50">
            <span>Tip Amount</span>
            <span className="font-medium text-white">
              <CurrencyDisplay amount={calculatedCustomAmount()} />
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
