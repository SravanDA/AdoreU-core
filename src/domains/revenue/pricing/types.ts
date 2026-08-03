import { 
  PricingSessionStatus, 
  AdjustmentType, 
  AdjustmentSource, 
  AdjustmentScope, 
  AdjustmentMode, 
  AdjustmentStatus,
  PricingAdjustment,
  PriceOverride
} from "@prisma/client"

export interface CartItemContext {
  id: string
  name: string
  type: "service" | "product" | "package" | "membership" | "other"
  productId?: string
  categoryId?: string
  basePrice: number
  quantity: number
  isTaxInclusive: boolean
  
  // Tax configuration loaded during initialization
  taxCategory?: {
    id: string
    isTaxInclusive: boolean
    rates: { name: string; percentage: number }[]
  }
  
  // Pipeline state mutated during evaluation
  overridePrice?: number          // Set in Stage 2
  lineTotal: number               // Set in Stage 3
  itemAdjustments: number         // Accumulator for item-scoped discounts
  adjustedAmount: number          // Set in Stage 8
  taxableAmount: number           // Set in Stage 9
  taxAmount: number               // Set in Stage 10
  cgst: number                    // Set in Stage 10
  sgst: number                    // Set in Stage 10
  igst: number                    // Set in Stage 10
  cess: number                    // Set in Stage 10
  taxRates: { name: string; rate: number; amount: number }[]
  
  // Back-references for rendering
  appliedAdjustments: PricingAdjustment[]
}

export interface PricingSessionContext {
  workspaceId: string
  locationId: string | null
  customerId: string | null
  
  // Input
  items: CartItemContext[]
  proposedAdjustments: Partial<PricingAdjustment>[]
  proposedOverrides: Partial<PriceOverride>[]
  
  // Aggregates
  subtotal: number
  totalItemAdjustments: number
  totalCartAdjustments: number
  netAmount: number
  totalTax: number
  grandTotal: number
  totalSavings: number
  
  // Evaluated Engine state
  approvedAdjustments: PricingAdjustment[]
  pendingApprovals: any[]
  errors: string[]
}
