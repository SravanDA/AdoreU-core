"use client"

import { ChevronRight, CreditCard, Banknote, Smartphone, Wallet, SplitSquareHorizontal, CircleEllipsis, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export const PAYMENT_METHODS = [
  { key: "cash", label: "Cash", icon: Banknote, color: "text-adu-mint" },
  { key: "card", label: "Card", icon: CreditCard, color: "text-adu-sky" },
  { key: "upi", label: "UPI", icon: Smartphone, color: "text-adu-periwinkle" },
  { key: "link", label: "Send Link", icon: MessageCircle, color: "text-adu-positive" },
  { key: "wallet", label: "Wallet", icon: Wallet, color: "text-adu-primary" },
  { key: "split", label: "Split payment", icon: SplitSquareHorizontal, color: "text-adu-text-secondary" },
  { key: "other", label: "Other", icon: CircleEllipsis, color: "text-adu-lavender" },
]

interface PosPaymentPanelProps {
  onBack: () => void
  onSelectMethod: (method: string) => void
}

export function PosPaymentPanel({ onBack, onSelectMethod }: PosPaymentPanelProps) {
  return (
    <div className="flex-1 flex flex-col h-full bg-adu-surface">
      {/* Breadcrumb Header */}
      <div className="h-8 px-8 flex items-center shrink-0">
        <div className="flex items-center text-adu-text-secondary text-caption font-medium tracking-tight">
          <Button onClick={onBack} className="transition-colors cursor-pointer">Cart</Button> <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-adu-text">Payment</span>
        </div>
      </div>

      <div className="px-8 pb-8 pt-4 flex-1 overflow-y-auto">
        <h1 className="text-xl tracking-tight font-medium text-adu-text tracking-tight mb-8">Select payment</h1>
        
        <div className="grid grid-cols-2 gap-4 max-w-2xl">
          {PAYMENT_METHODS.map(pm => {
            const Icon = pm.icon
            return (
              <button
                key={pm.key}
                onClick={() => onSelectMethod(pm.key)}
                className="flex flex-col items-center justify-center gap-3 p-8 bg-adu-surface0 border border-adu-border/50 rounded-xl hover:bg-adu-surface-hover hover:border-adu-border transition-all cursor-pointer group"
              >
                <div className={`w-5 h-5 rounded-md bg-adu-surface border border-adu-border flex items-center justify-center shadow-subtle group-hover:scale-105 transition-transform`}>
                  <Icon className={`w-5 h-5 ${pm.color}`} />
                </div>
                <span className="text-body2 font-medium text-adu-text">{pm.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
