"use client"

import { useState, useEffect, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { Button } from "@/components/ui/button"
import { Delete, ArrowRight, CheckCircle } from "lucide-react"
import { CloseButton } from "@/components/ui/close-button"
import { PAYMENT_METHODS } from "./pos-payment-panel"
import { cn } from "@/lib/utils"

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

  const handleKeypad = useCallback((val: string) => {
    if (val === "backspace") {
      setInputValue(prev => prev.slice(0, -1))
    } else if (val === ".") {
      setInputValue(prev => prev.includes(".") ? prev : prev + val)
    } else {
      // If we just opened and they start typing, overwrite the pre-filled balance
      setInputValue(prev => {
        if (prev === balanceDue.toString() && val !== ".") {
          return val
        }
        return prev + val
      })
    }
  }, [balanceDue])

  const currentAmount = parseFloat(inputValue) || 0
  const isComplete = currentAmount >= balanceDue
  const leftToPay = Math.max(0, balanceDue - currentAmount)
  const changeDue = Math.max(0, currentAmount - balanceDue)
  const methodObj = PAYMENT_METHODS.find(m => m.key === method) || { label: method ? method.toUpperCase() : "Payment" }

  const handleConfirm = useCallback(() => {
    console.log("PosPaymentKeypadModal handleConfirm", { currentAmount, balanceDue, inputValue })
    if (currentAmount > 0) {
      onAddPayment(currentAmount)
    }
  }, [currentAmount, balanceDue, inputValue, onAddPayment])

  // Physical Keyboard Listener for lightning-fast cashier operation
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        handleKeypad(e.key)
      } else if (e.key === ".") {
        handleKeypad(".")
      } else if (e.key === "Backspace") {
        handleKeypad("backspace")
      } else if (e.key === "Enter") {
        e.preventDefault()
        handleConfirm()
      } else if (e.key === "Escape") {
        onOpenChange(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, handleKeypad, handleConfirm, onOpenChange])

  const quickAmounts = [
    balanceDue,
    Math.ceil(balanceDue / 50) * 50,
    Math.ceil(balanceDue / 100) * 100,
    Math.ceil(balanceDue / 500) * 500,
  ].filter((v, i, a) => v > 0 && a.indexOf(v) === i && v >= balanceDue) // unique and >= balance

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="bg-adu-surface border border-border sm:max-w-[340px] p-0 overflow-hidden hide-close-button rounded-[16px] shadow-2xl">
        <CloseButton onClick={() => onOpenChange(false)} className="absolute top-4 right-4 z-10 w-8 h-8" />

        <DialogHeader className="px-6 pt-5 pb-3 border-b border-border/80 text-left">
          <DialogTitle className="text-[14px] font-semibold text-white tracking-tight flex items-center gap-2">
            <span>Add {methodObj.label} Tender</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-6 pb-6 pt-4 flex flex-col gap-4">
          
          {/* Main Display */}
          <div className="bg-background/80 rounded-[12px] p-4 border border-border/60 flex flex-col items-center justify-center">
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">
              Tender Amount
            </span>
            <div className="flex justify-center items-baseline gap-1">
              <span className="text-xl font-normal text-muted-foreground">₹</span>
              <span className="text-3xl font-semibold text-white tracking-tight tabular-nums">
                {inputValue || "0"}
              </span>
            </div>

            {/* Change Due Display */}
            {method === "cash" && changeDue > 0 && (
              <div className="mt-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[12px] font-medium flex items-center gap-1">
                <span>Change to return:</span>
                <span className="font-bold"><CurrencyDisplay amount={changeDue} /></span>
              </div>
            )}
          </div>

          {/* Smart Quick Cash Chips */}
          <div className="flex justify-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
            {quickAmounts.map((amt, i) => (
              <Button
                key={i}
                type="button"
                onClick={() => setInputValue(amt.toString())}
                variant="outline"
                className={cn(
                  "shrink-0 h-8 px-3 rounded-[8px] text-[12px] font-medium transition-all",
                  amt === currentAmount 
                    ? "bg-white text-black border-white font-semibold" 
                    : "border-border bg-adu-surface-hover/70 text-foreground hover:bg-adu-surface-hover hover:text-white"
                )}
              >
                ₹{amt.toLocaleString(undefined, { minimumFractionDigits: amt % 1 !== 0 ? 2 : 0, maximumFractionDigits: 2 })}
              </Button>
            ))}
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => handleKeypad(num.toString())}
                className="h-11 rounded-[10px] bg-adu-surface-hover/80 border border-border/80 hover:bg-adu-surface-active active:scale-95 text-[18px] font-medium text-white transition-all flex items-center justify-center"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleKeypad(".")}
              className="h-11 rounded-[10px] bg-adu-surface-hover/40 border border-border/40 hover:bg-adu-surface-hover text-[20px] font-medium text-muted-foreground hover:text-white active:scale-95 transition-all flex items-center justify-center"
            >
              .
            </button>
            <button
              type="button"
              onClick={() => handleKeypad("0")}
              className="h-11 rounded-[10px] bg-adu-surface-hover/80 border border-border/80 hover:bg-adu-surface-active text-[18px] font-medium text-white active:scale-95 transition-all flex items-center justify-center"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleKeypad("backspace")}
              className="h-11 rounded-[10px] bg-adu-surface-hover/40 border border-border/40 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-muted-foreground active:scale-95 transition-all flex items-center justify-center"
            >
              <Delete className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Remaining Balance & Action */}
          <div className="flex flex-col gap-3 pt-3 border-t border-border">
            <div className="flex justify-between items-center px-1 text-[13px]">
              <span className="text-muted-foreground">Remaining after tender:</span>
              <span className="font-medium text-white">
                <CurrencyDisplay amount={leftToPay} />
              </span>
            </div>
            
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={currentAmount <= 0}
              className="w-full h-11 bg-white text-black hover:bg-gray-200 font-semibold rounded-[10px] text-[14px] transition-colors disabled:opacity-50 disabled:bg-adu-surface-hover disabled:text-muted-foreground flex items-center justify-center gap-2"
            >
              {isComplete ? (
                <>
                  <span>Settle Payment</span>
                  <CheckCircle className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Add Tender</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  )
}
