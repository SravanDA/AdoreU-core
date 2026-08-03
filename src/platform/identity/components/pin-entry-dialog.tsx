"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2, Lock } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  requireReason?: boolean
  onComplete: (pin: string, reason?: string) => void
}

export function PinEntryDialog({ open, onOpenChange, title = "Manager Approval", description = "Enter PIN to authorize.", requireReason = false, onComplete }: Props) {
  const [pin, setPin] = useState("")
  const [reason, setReason] = useState("")

  function handleDigit(digit: string) {
    if (requireReason && !reason.trim()) {
      return // Must enter reason first
    }
    
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      if (newPin.length === 4) {
        onComplete(newPin, requireReason ? reason : undefined)
        // Reset pin after short delay to not leave it visibly filled
        setTimeout(() => {
          setPin("")
          setReason("")
        }, 300)
      }
    }
  }

  function handleBackspace() {
    setPin(prev => prev.slice(0, -1))
  }

  return (
    <Dialog open={open} onOpenChange={(val) => {
      onOpenChange(val)
      if (!val) setPin("")
    }}>
      <DialogContent className="bg-adu-background border border-adu-border rounded-[20px] w-[320px] p-8 text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-adu-surface flex items-center justify-center mb-4 border border-adu-border">
          <Lock className="w-5 h-5 text-adu-text-secondary" />
        </div>
        <DialogTitle className="text-[1.2rem] font-semibold text-adu-text mb-1">{title}</DialogTitle>
        <p className="text-[12px] text-adu-text-secondary mb-6">{description}</p>

        {requireReason && (
          <div className="w-full mb-6">
            <input
              type="text"
              placeholder="Reason for authorization..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-adu-surface border border-adu-border text-adu-text rounded-[20px] h-11 px-3 text-[13px] outline-none focus:border-adu-border transition-colors placeholder:text-adu-text/30"
            />
          </div>
        )}

        {/* PIN Dots */}
        <div className="flex gap-4 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-4 h-4 flex items-center justify-center">
              <div 
                className={`w-3 h-3 rounded-full transition-all duration-200 ${pin.length > i ? "bg-adu-neon text-white border-transparent scale-110" : "bg-adu-surface0"}`}
              />
            </div>
          ))}
        </div>

        {/* NumPad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleDigit(num.toString())}
              disabled={requireReason && !reason.trim()}
              className="w-full aspect-square flex items-center justify-center text-[20px] font-medium text-adu-text bg-adu-surface border border-adu-border hover:bg-adu-surface-hover transition-colors rounded-[20px] disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {num}
            </button>
          ))}
          <div className="w-full aspect-square" />
          <button
            onClick={() => handleDigit("0")}
            disabled={requireReason && !reason.trim()}
            className="w-full aspect-square flex items-center justify-center text-[20px] font-medium text-adu-text bg-adu-surface border border-adu-border hover:bg-adu-surface-hover transition-colors rounded-[20px] disabled:opacity-30 disabled:cursor-not-allowed"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="w-full aspect-square flex items-center justify-center text-[12px] font-medium /50 bg-adu-surface border border-adu-border hover:bg-adu-surface-hover transition-colors rounded-[20px] uppercase tracking-widest !"
          >
            DEL
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
