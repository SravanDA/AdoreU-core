"use client"

import { ChevronRight, CreditCard, Banknote, Smartphone, Wallet, SplitSquareHorizontal, CircleEllipsis, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export const PAYMENT_METHODS = [
  { key: "cash", label: "Cash", icon: Banknote, color: "text-green-500" },
  { key: "card", label: "Card", icon: CreditCard, color: "text-blue-500" },
  { key: "upi", label: "UPI", icon: Smartphone, color: "text-purple-500" },
  { key: "link", label: "Send Link", icon: MessageCircle, color: "text-[#25D366]" },
  { key: "wallet", label: "Wallet", icon: Wallet, color: "text-yellow-500" },
  { key: "split", label: "Split payment", icon: SplitSquareHorizontal, color: "text-adu-text-secondary" },
  { key: "other", label: "Other", icon: CircleEllipsis, color: "text-indigo-400" },
]

interface PosPaymentPanelProps {
  onBack: () => void
  onSelectMethod: (method: string) => void
}

export function PosPaymentPanel({ onBack, onSelectMethod }: PosPaymentPanelProps) {
  return (
    <div className="flex-1 flex flex-col h-full bg-adu-surface">
      {/* Breadcrumb Header */}
      <div className="h-16 px-8 flex items-center shrink-0">
        <div className="flex items-center text-adu-text-secondary text-caption font-medium tracking-wide">
          <Button onClick={onBack} className="transition-colors cursor-pointer">Cart</Button> <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-adu-text">Payment</span>
        </div>
      </div>

      <div className="px-8 pb-8 pt-4 flex-1 overflow-y-auto">
        <h1 className="text-3xl font-semibold text-adu-text tracking-tight mb-8">Select payment</h1>
        
        <div className="grid grid-cols-2 gap-4 max-w-2xl">
          {PAYMENT_METHODS.map(pm => {
            const Icon = pm.icon
            return (
              <Button
                key={pm.key}
                onClick={() => onSelectMethod(pm.key)}
                className="flex flex-col items-center justify-center gap-3 p-8 bg-adu-background border border-adu-border rounded-[24px] hover:bg-adu-surface-hover transition-colors"
              >
                <Icon className={`w-8 h-8 ${pm.color}`} />
                <span className="text-subheading font-medium text-adu-text">{pm.label}</span>
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
