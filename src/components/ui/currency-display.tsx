"use client"

import { useCurrency } from "@/lib/currency"

export function CurrencyDisplay({ amount, className }: { amount: number | string | any | null | undefined, className?: string }) {
  const formatCurrency = useCurrency()
  const displayValue = formatCurrency(amount)
  
  if (className) {
    return <span className={className}>{displayValue}</span>
  }
  
  return <>{displayValue}</>
}
