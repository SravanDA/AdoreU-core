"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { Delete } from "lucide-react"
import { CloseButton } from "@/components/ui/close-button"
import { PAYMENT_METHODS } from "./pos-payment-panel"

interface PosPaymentKeypadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  method: string | null
  balanceDue: number
  staffName?: string
  onAddPayment: (amount: number) => void
}

export function PosPaymentKeypadModal({
  open,
  onOpenChange,
  method,
  balanceDue,
  staffName,
  onAddPayment
}: PosPaymentKeypadModalProps) {
  const [inputValue, setInputValue] = useState<string>("")

  // Reset and pre-fill when opened
  useEffect(() => {
    if (open && balanceDue > 0) {
      setInputValue(balanceDue.toString())
    } else {
      setInputValue("")
    }
  }, [open, balanceDue])

  const handleKeypad = (val: string) => {
    if (val === "backspace") {
      setInputValue(prev => prev.slice(0, -1))
    } else if (val === ".") {
      if (!inputValue.includes(".")) setInputValue(prev => prev + val)
    } else {
      // If we just opened and they start typing, overwrite the pre-filled balance
      if (inputValue === balanceDue.toString() && val !== ".") {
        setInputValue(val)
      } else {
        setInputValue(prev => prev + val)
      }
    }
  }

  const currentAmount = parseFloat(inputValue) || 0
  const isComplete = currentAmount >= balanceDue
  const leftToPay = Math.max(0, balanceDue - currentAmount)
  const methodObj = PAYMENT_METHODS.find(m => m.key === method)

  const quickAmounts = [
    balanceDue,
    Math.ceil(balanceDue),
    Math.ceil(balanceDue / 10) * 10,
    Math.ceil(balanceDue / 100) * 100,
  ].filter((v, i, a) => a.indexOf(v) === i) // unique

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gradient-to-br from-[#121212] to-[#080808] border border-adu-border text-adu-text sm:max-w-[380px] p-0 overflow-hidden hide-close-button shadow-2xl rounded-[32px] backdrop-blur-xl">
        <CloseButton onClick={() => onOpenChange(false)} className="absolute top-5 right-5 z-10" />

        <DialogHeader className="px-8 pt-8 pb-4 border-b border-adu-border">
          <DialogTitle className="text-caption font-medium text-adu-text-secondary tracking-widest text-center uppercase">
            Add {methodObj?.label} Payment
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-8 pb-8 space-y-8 pt-6">
          
          {/* Display */}
          <div className="flex justify-center items-end gap-1 pb-4">
            <span className="text-3xl font-light text-adu-text-muted mb-1">₹</span>
            <span className="text-6xl font-light text-adu-text tracking-tighter tabular-nums">
              {inputValue || "0"}
            </span>
          </div>

          {/* Quick Chips */}
          <div className="flex justify-center gap-3 overflow-x-auto pb-2 scrollbar-hide px-2">
            {quickAmounts.map((amt, i) => (
              <Button
                key={i}
                onClick={() => setInputValue(amt.toString())}
                className="shrink-0 px-5 py-2.5 rounded-full border border-adu-border bg-adu-surface text-caption font-medium text-adu-text hover:bg-adu-surface-hover hover:text-adu-text transition-all shadow-sm active:scale-95"
              >
                ₹{amt.toLocaleString(undefined, { minimumFractionDigits: amt % 1 !== 0 ? 2 : 0, maximumFractionDigits: 2 })}
              </Button>
            ))}
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <Button
                key={num}
                onClick={() => handleKeypad(num.toString())}
                className="h-16 rounded-[20px] bg-adu-surface border border-adu-border hover:bg-adu-surface-hover hover:border-adu-border text-2xl font-light text-adu-text transition-all active:scale-90 active:bg-adu-surface0 flex items-center justify-center shadow-sm"
              >
                {num}
              </Button>
            ))}
            <Button
              onClick={() => handleKeypad(".")}
              className="h-16 rounded-[20px] bg-transparent text-2xl font-light text-adu-text-secondary hover:bg-adu-surface-hover hover:text-adu-text transition-all active:scale-90 flex items-center justify-center"
            >
              .
            </Button>
            <Button
              onClick={() => handleKeypad("0")}
              className="h-16 rounded-[20px] bg-adu-surface border border-adu-border hover:bg-adu-surface-hover hover:border-adu-border text-2xl font-light text-adu-text transition-all active:scale-90 active:bg-adu-surface0 flex items-center justify-center shadow-sm"
            >
              0
            </Button>
            <Button
              onClick={() => handleKeypad("backspace")}
              className="h-16 rounded-[20px] bg-transparent flex items-center justify-center hover:bg-adu-surface-hover text-adu-text-secondary hover:text-adu-text transition-all active:scale-90"
            >
              <Delete className="w-6 h-6" strokeWidth={1.5} />
            </Button>
          </div>

          {/* Footer Info */}
          {staffName && (
            <div className="text-caption text-adu-text-secondary text-center pb-2">
              Cash received by <span className="text-indigo-400 font-medium">· {staffName}</span>
            </div>
          )}

          {/* Bottom Action */}
          <div className="flex flex-col items-stretch gap-4 pt-4 border-t border-adu-border mt-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-caption2 font-medium text-adu-text-secondary uppercase tracking-widest">Balance</span>
              <span className="text-caption font-medium text-adu-text"><CurrencyDisplay amount={leftToPay} /></span>
            </div>
            <Button
              onClick={() => {
                if (currentAmount > 0) {
                  onAddPayment(currentAmount)
                }
              }}
              disabled={currentAmount <= 0}
              className="w-full h-14 bg-white hover:bg-gray-200 text-adu-text-inverse font-semibold rounded-[20px] text-body uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
            >
              {isComplete ? "Settle Payment" : "Add Payment"}
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  )
}
