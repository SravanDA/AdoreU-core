"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DollarSign, Smartphone, CreditCard, Gift, Sparkles, CheckCircle2, SplitSquareHorizontal, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TenderAllocation {
  method: "cash" | "upi" | "card" | "gift_card" | "wallet"
  amount: number
  reference?: string
  tenderedCash?: number
}

interface PosMultiTenderSplitModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  grandTotal: number
  onConfirm: (tenders: { method: string; amount: number }[]) => void
}

export function PosMultiTenderSplitModal({
  open,
  onOpenChange,
  grandTotal,
  onConfirm
}: PosMultiTenderSplitModalProps) {
  const [cashAmount, setCashAmount] = useState<string>("")
  const [cashTendered, setCashTendered] = useState<string>("")
  const [upiAmount, setUpiAmount] = useState<string>("")
  const [upiRef, setUpiRef] = useState<string>("")
  const [cardAmount, setCardAmount] = useState<string>("")
  const [cardRef, setCardRef] = useState<string>("")
  const [voucherAmount, setVoucherAmount] = useState<string>("")

  // Reset or pre-fill on open
  useEffect(() => {
    if (open) {
      // Default to 50/50 Cash + UPI split as an ergonomic starting point
      const half = Math.round(grandTotal / 2)
      setCashAmount(half.toString())
      setUpiAmount((grandTotal - half).toString())
      setCashTendered("")
      setCardAmount("")
      setVoucherAmount("")
      setUpiRef("")
      setCardRef("")
    }
  }, [open, grandTotal])

  const numCash = parseFloat(cashAmount) || 0
  const numUpi = parseFloat(upiAmount) || 0
  const numCard = parseFloat(cardAmount) || 0
  const numVoucher = parseFloat(voucherAmount) || 0
  const numCashTendered = parseFloat(cashTendered) || 0

  const totalAllocated = numCash + numUpi + numCard + numVoucher
  const remainingDue = Math.max(0, grandTotal - totalAllocated)
  const changeDue = numCash > 0 && numCashTendered > numCash ? numCashTendered - numCash : 0
  const isSettled = Math.abs(totalAllocated - grandTotal) < 0.01

  const handleSplitEven = (parts: number) => {
    const each = Math.floor(grandTotal / parts)
    const remainder = grandTotal - (each * parts)
    if (parts === 2) {
      setCashAmount(each.toString())
      setUpiAmount((each + remainder).toString())
      setCardAmount("")
      setVoucherAmount("")
    } else if (parts === 3) {
      setCashAmount(each.toString())
      setUpiAmount(each.toString())
      setCardAmount((each + remainder).toString())
      setVoucherAmount("")
    }
  }

  const handleFillRemaining = (setter: (v: string) => void, currentVal: number) => {
    setter((currentVal + remainingDue).toString())
  }

  const handleConfirm = () => {
    if (!isSettled) return

    const tenders: { method: string; amount: number }[] = []
    if (numCash > 0) tenders.push({ method: "cash", amount: numCash })
    if (numUpi > 0) tenders.push({ method: "upi", amount: numUpi })
    if (numCard > 0) tenders.push({ method: "card", amount: numCard })
    if (numVoucher > 0) tenders.push({ method: "gift_card", amount: numVoucher })

    onConfirm(tenders)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-adu-background border-adu-border p-6 rounded-[20px] shadow-2xl">
        <DialogHeader className="border-b border-adu-border pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <SplitSquareHorizontal className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <DialogTitle className="text-lg font-medium text-adu-text tracking-tight">
                  Multi-Tender Bill Split
                </DialogTitle>
                <p className="text-xs text-adu-text-secondary">
                  Split bill across multiple manual payment methods
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-adu-text-muted uppercase tracking-wider block">Grand Total</span>
              <span className="text-xl font-bold text-adu-text">
                <CurrencyDisplay amount={grandTotal} />
              </span>
            </div>
          </div>
        </DialogHeader>

        {/* Quick Split Buttons */}
        <div className="flex items-center justify-between py-2 border-b border-adu-border/60">
          <span className="text-xs text-adu-text-secondary">Quick Split Templates:</span>
          <div className="flex items-center gap-2">
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => handleSplitEven(2)}
              className="h-7 text-xs"
            >
              50 / 50 (Cash + UPI)
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={() => handleSplitEven(3)}
              className="h-7 text-xs"
            >
              3-Way Split (Cash + UPI + Card)
            </Button>
          </div>
        </div>

        {/* Tender Inputs Grid */}
        <div className="space-y-4 py-3 max-h-[55vh] overflow-y-auto pr-1">
          {/* 1. Cash Tender */}
          <div className="p-3.5 rounded-[12px] bg-adu-surface border border-adu-border flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <Label className="text-sm font-medium text-adu-text">Cash Tender</Label>
              </div>
              {remainingDue > 0 && (
                <button 
                  type="button" 
                  onClick={() => handleFillRemaining(setCashAmount, numCash)}
                  className="text-[11px] text-emerald-400 hover:underline"
                >
                  + Add Remaining ({remainingDue})
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Amount to Apply</span>
                <Input 
                  type="number"
                  placeholder="₹0"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Cash Given by Guest (Optional)</span>
                <Input 
                  type="number"
                  placeholder="e.g. 2000"
                  value={cashTendered}
                  onChange={(e) => setCashTendered(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text font-mono"
                />
              </div>
            </div>
            {changeDue > 0 && (
              <div className="text-xs text-emerald-400 font-medium flex items-center justify-between pt-1">
                <span>Change to Return:</span>
                <span className="font-mono font-bold"><CurrencyDisplay amount={changeDue} /></span>
              </div>
            )}
          </div>

          {/* 2. UPI / QR Tender */}
          <div className="p-3.5 rounded-[12px] bg-adu-surface border border-adu-border flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-purple-400" />
                <Label className="text-sm font-medium text-adu-text">UPI / QR (GPay, PhonePe, Paytm)</Label>
              </div>
              {remainingDue > 0 && (
                <button 
                  type="button" 
                  onClick={() => handleFillRemaining(setUpiAmount, numUpi)}
                  className="text-[11px] text-purple-400 hover:underline"
                >
                  + Add Remaining ({remainingDue})
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Amount to Apply</span>
                <Input 
                  type="number"
                  placeholder="₹0"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Reference / UTR No. (Optional)</span>
                <Input 
                  placeholder="e.g. UPI-928172"
                  value={upiRef}
                  onChange={(e) => setUpiRef(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text text-xs"
                />
              </div>
            </div>
          </div>

          {/* 3. Card POS Terminal Tender */}
          <div className="p-3.5 rounded-[12px] bg-adu-surface border border-adu-border flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-cyan-400" />
                <Label className="text-sm font-medium text-adu-text">Credit / Debit Card Terminal</Label>
              </div>
              {remainingDue > 0 && (
                <button 
                  type="button" 
                  onClick={() => handleFillRemaining(setCardAmount, numCard)}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  + Add Remaining ({remainingDue})
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Amount to Apply</span>
                <Input 
                  type="number"
                  placeholder="₹0"
                  value={cardAmount}
                  onChange={(e) => setCardAmount(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text font-mono"
                />
              </div>
              <div>
                <span className="text-[10px] text-adu-text-muted block mb-1">Auth Code / Card Digits (Optional)</span>
                <Input 
                  placeholder="e.g. Auth-4012"
                  value={cardRef}
                  onChange={(e) => setCardRef(e.target.value)}
                  className="h-9 bg-adu-background border-adu-border text-adu-text text-xs"
                />
              </div>
            </div>
          </div>

          {/* 4. Voucher / Loyalty Credit */}
          <div className="p-3.5 rounded-[12px] bg-adu-surface border border-adu-border flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-rose-400" />
                <Label className="text-sm font-medium text-adu-text">Gift Voucher / Loyalty Credit</Label>
              </div>
              {remainingDue > 0 && (
                <button 
                  type="button" 
                  onClick={() => handleFillRemaining(setVoucherAmount, numVoucher)}
                  className="text-[11px] text-rose-400 hover:underline"
                >
                  + Add Remaining ({remainingDue})
                </button>
              )}
            </div>
            <div>
              <Input 
                type="number"
                placeholder="₹0"
                value={voucherAmount}
                onChange={(e) => setVoucherAmount(e.target.value)}
                className="h-9 bg-adu-background border-adu-border text-adu-text font-mono"
              />
            </div>
          </div>
        </div>

        {/* Footer Summary & Confirmation */}
        <div className="pt-4 border-t border-adu-border flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-3 text-xs">
              <span className="text-adu-text-secondary">Allocated: <CurrencyDisplay amount={totalAllocated} /></span>
              <span className="text-adu-text-muted">·</span>
              {remainingDue > 0 ? (
                <span className="text-rose-400 font-medium">Remaining Due: <CurrencyDisplay amount={remainingDue} /></span>
              ) : (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Balanced
                </span>
              )}
            </div>
            {changeDue > 0 && (
              <p className="text-xs text-adu-text font-medium">
                Change to Guest: <CurrencyDisplay amount={changeDue} />
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              disabled={!isSettled}
              onClick={handleConfirm}
              className={cn("bg-adu-neon text-white min-w-[160px]", !isSettled && "opacity-50 cursor-not-allowed")}
            >
              Confirm Split & Settle
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
