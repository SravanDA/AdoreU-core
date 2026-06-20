// AdoreU — Checkout Pipeline Engine
// Phase 1: Pipeline Architecture

import { db } from "@/lib/db"

export interface CartItem {
  id: string
  name: string
  type: "service" | "product" | "package" | "membership" | "other"
  price: number
  quantity: number
  soldByStaffId?: string
  recommendedByStaffId?: string
  // Output fields populated by engines:
  taxRate?: number 
  taxAmount?: number
  lineTotal?: number
  discountAmount?: number
}

export interface CheckoutState {
  workspaceId: string
  customerId: string | null
  cart: CartItem[]
  
  // Config
  manualDiscountType: "none" | "fixed" | "percentage"
  manualDiscountValue: number
  
  // Data Context (loaded by InitEngine)
  workspace: any
  dbServices: any[]
  dbProducts: any[]
  activePackages: any[]
  activeMemberships: any[]
  
  // Running Totals
  subtotal: number
  packageSavings: number
  membershipSavings: number
  membershipDescription: string
  manualDiscountAmount: number
  taxableAmount: number
  totalTaxAmount: number
  grandTotal: number
  
  // Actions to perform
  packageRedemptions: { customerPackageId: string; serviceId: string }[]
  membershipUsages: { customerMembershipId: string; benefitId: string }[]
  inventoryConsumption: { productId: string; productName: string; quantity: number }[]
  
  // Errors/Warnings
  errors: string[]
}

export type CheckoutEngine = (state: CheckoutState) => Promise<CheckoutState>

export async function runCheckoutPipeline(initialState: Partial<CheckoutState>, engines: CheckoutEngine[]): Promise<CheckoutState> {
  let state = {
    workspaceId: "",
    customerId: null,
    cart: [],
    manualDiscountType: "none" as const,
    manualDiscountValue: 0,
    workspace: null,
    dbServices: [],
    dbProducts: [],
    activePackages: [],
    activeMemberships: [],
    subtotal: 0,
    packageSavings: 0,
    membershipSavings: 0,
    membershipDescription: "",
    manualDiscountAmount: 0,
    taxableAmount: 0,
    totalTaxAmount: 0,
    grandTotal: 0,
    packageRedemptions: [],
    membershipUsages: [],
    inventoryConsumption: [],
    errors: [],
    ...initialState
  }

  for (const engine of engines) {
    state = await engine(state)
    if (state.errors.length > 0) {
      break // Stop pipeline on fatal validation errors
    }
  }

  return state
}
