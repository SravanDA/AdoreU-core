"use client"

import { DollarSign, CreditCard, Smartphone, Wallet, SplitSquareHorizontal, Gift, Trash2, CheckCircle2 } from "lucide-react"
import { CurrencyDisplay } from "@/components/ui/currency-display"
import { cn } from "@/lib/utils"

interface Props {
  currentMethod: string | null
  onSelectMethod: (method: string) => void
  balanceDue?: number
  payments?: { method: string; amount: number }[]
  onRemovePayment?: (method: string) => void
}

export function CheckoutPaymentView({
  currentMethod,
  onSelectMethod,
  balanceDue = 0,
  payments = [],
  onRemovePayment
}: Props) {
  
  const paymentMethods = [
    { id: 'cash', label: 'Cash', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { id: 'upi', label: 'UPI / QR Code', icon: Smartphone, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { id: 'wallet', label: 'Client Wallet', icon: Wallet, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { id: 'gift_card', label: 'Gift Voucher', icon: Gift, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { id: 'split', label: 'Split Payment', icon: SplitSquareHorizontal, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  ]

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="flex-1 flex flex-col h-full bg-background p-8 overflow-y-auto hide-scrollbar">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground mb-6">
        <span className="text-muted-foreground">Cart</span>
        <span>&gt;</span>
        <span className="text-muted-foreground">Tip</span>
        <span>&gt;</span>
        <span className="text-white font-medium">Payment</span>
      </div>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[28px] font-medium text-white tracking-tight">
            Select payment
          </h1>
          <p className="text-[14px] text-muted-foreground mt-1">
            Choose a tender to settle the remaining balance
          </p>
        </div>

        <div className="text-right">
          <span className="text-[12px] text-muted-foreground uppercase tracking-wider block">Remaining Due</span>
          <span className={cn(
            "text-[22px] font-bold tracking-tight",
            balanceDue > 0 ? "text-white" : "text-emerald-400 flex items-center gap-1.5 justify-end"
          )}>
            {balanceDue > 0 ? (
              <CurrencyDisplay amount={balanceDue} />
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Fully Paid</span>
              </>
            )}
          </span>
        </div>
      </div>

      {/* Applied Tenders (if split or partial payments exist) */}
      {payments.length > 0 && (
        <div className="bg-adu-surface rounded-[12px] border border-border p-4 mb-8">
          <div className="text-[13px] font-medium text-white mb-3 flex items-center justify-between">
            <span>Applied Payments ({payments.length})</span>
            <span className="text-muted-foreground">Total Paid: <CurrencyDisplay amount={totalPaid} /></span>
          </div>

          <div className="flex flex-col gap-2">
            {payments.map((p, idx) => (
              <div 
                key={`${p.method}-${idx}`}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-adu-surface-hover/70 border border-border/50 text-[14px]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="capitalize font-medium text-white">{p.method.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-white">
                    <CurrencyDisplay amount={p.amount} />
                  </span>
                  {onRemovePayment && (
                    <button
                      onClick={() => onRemovePayment(p.method)}
                      className="text-muted-foreground hover:text-red-400 transition-colors p-1"
                      title="Remove tender"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Options Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
        {paymentMethods.map((method) => {
          const Icon = method.icon
          const isSelected = currentMethod === method.id
          
          return (
            <button
              key={method.id}
              onClick={() => onSelectMethod(method.id)}
              className={cn(
                "flex flex-col items-start justify-between p-5 rounded-[12px] bg-adu-surface transition-all gap-3 h-[110px] border text-left group",
                isSelected 
                  ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30" 
                  : "border-border hover:bg-adu-surface-hover hover:border-white/20"
              )}
            >
              <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105", method.bg)}>
                <Icon className={cn("w-5 h-5", method.color)} />
              </div>
              <span className="text-[15px] font-medium text-white">
                {method.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
