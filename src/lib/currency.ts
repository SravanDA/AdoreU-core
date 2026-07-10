// src/lib/currency.ts

import { useWorkspace } from "./workspace-context"

export function formatCurrencyAmount(amount: number | string | any | null | undefined, currencyCode: string = "INR"): string {
  if (amount === null || amount === undefined) return ""
  
  const num = typeof amount === "string" 
    ? parseFloat(amount) 
    : typeof amount === "object" && 'toString' in amount 
      ? parseFloat(amount.toString()) 
      : typeof amount === "number" ? amount : NaN
  
  if (isNaN(num)) return ""

  const localeMap: Record<string, string> = {
    "INR": "en-IN",
    "USD": "en-US",
    "EUR": "en-IE"
  }

  const locale = localeMap[currencyCode] || "en-US"

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num)
}

// For Client Components
export function useCurrency() {
  const { workspace } = useWorkspace()
  
  return function formatCurrency(amount: number | string | any | null | undefined) {
    return formatCurrencyAmount(amount, workspace?.currency || "INR")
  }
}


