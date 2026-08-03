import { PricingSessionContext } from "./types"
import { PricingAdjustment } from "@prisma/client"
import { adjustmentEngine } from "./adjustment.engine"
import { taxEngine } from "./tax.engine"
import { policyEngine } from "./policy.engine"
import { approvalEngine } from "./approval.engine"

export const pricingEngine = {
  /**
   * Evaluates the 11-stage deterministic pricing pipeline.
   */
  async compute(context: PricingSessionContext): Promise<PricingSessionContext> {
    // STAGE 1: INITIALIZE PRICING SESSION
    // Ensure the context is clean
    context.approvedAdjustments = []
    context.pendingApprovals = []
    context.errors = []
    context.subtotal = 0

    // STAGE 2: RESOLVE BASE PRICES & OVERRIDES
    // In a real system, we would query contract pricing, tier pricing, etc.
    for (const item of context.items) {
      const override = context.proposedOverrides.find(o => o.itemId === item.id)
      if (override) {
        // Enqueue approval if necessary based on policy later
        item.overridePrice = Number(override.overridePrice)
      }
    }

    // STAGE 3: COMPUTE LINE TOTALS
    for (const item of context.items) {
      const effectivePrice = item.overridePrice !== undefined ? item.overridePrice : item.basePrice
      item.lineTotal = effectivePrice * item.quantity
      item.itemAdjustments = 0
      item.appliedAdjustments = []
      context.subtotal += item.lineTotal
    }

    // STAGE 4: RESOLVE ENTITLEMENTS (Packages, Memberships)
    // We parse proposed adjustments that are entitlements
    const entitlements = context.proposedAdjustments.filter(a => 
      a.source === "package" || a.source === "membership"
    )

    // STAGE 5: RESOLVE AUTOMATIC ADJUSTMENTS (Promotions, Campaigns)
    const promotions = context.proposedAdjustments.filter(a => 
      a.source === "promotion" || a.source === "system"
    )

    // STAGE 6: APPLY MANUAL ADJUSTMENTS (Coupons, Overrides, Loyalty, AI)
    const manualAdjustments = context.proposedAdjustments.filter(a => 
      a.source === "manual" || a.source === "coupon" || a.source === "loyalty" || a.source === "ai"
    )

    // Collect all adjustments
    let allAdjustments = [...entitlements, ...promotions, ...manualAdjustments]

    // STAGE 7: EVALUATE POLICIES
    // Verify against limits, margins, roles
    allAdjustments = await policyEngine.evaluateAdjustments(context, allAdjustments)
    
    // Process Approvals (block pending adjustments)
    for (const adj of allAdjustments) {
      if (adj.status === "approved" || adj.status === "applied") {
        context.approvedAdjustments.push(adj as PricingAdjustment)
      } else if (adj.status === "pending_approval") {
        context.pendingApprovals.push(adj)
        await approvalEngine.requestApproval(context, adj)
      }
    }

    // STAGE 8: RESOLVE STACKING
    context = adjustmentEngine.resolveStacking(context)

    // STAGE 9: COMPUTE TAXABLE AMOUNTS
    for (const item of context.items) {
      // Cart level discounts are proportionally distributed to items ONLY for tax computation.
      // E.g., if cart discount is 10%, we reduce taxable amount of each item by 10%.
      let taxProportionFactor = 1
      if (context.totalCartAdjustments > 0) {
         const subtotalAfterItemDiscounts = context.subtotal - context.totalItemAdjustments
         if (subtotalAfterItemDiscounts > 0) {
            taxProportionFactor = 1 - (context.totalCartAdjustments / subtotalAfterItemDiscounts)
         }
      }
      
      item.taxableAmount = Math.max(0, item.adjustedAmount * taxProportionFactor)
    }

    // STAGE 10: DELEGATE TO TAX ENGINE
    context = taxEngine.calculateTaxes(context)

    // STAGE 11: ASSEMBLE PRICING RESULT
    // Subtotal was computed in Stage 3
    // Item Adjustments & Cart Adjustments in Stage 8
    context.netAmount = context.subtotal - context.totalItemAdjustments - context.totalCartAdjustments
    
    if (context.items.some(i => i.isTaxInclusive)) {
      // If ANY item is tax inclusive, the tax is already inside the netAmount.
      // For pure exclusive, grandTotal = netAmount + totalTax
      // We will sum item by item to be precise
      context.grandTotal = context.items.reduce((sum, item) => {
        return sum + (item.isTaxInclusive ? item.adjustedAmount : item.adjustedAmount + item.taxAmount)
      }, 0)
      
      // Deduct cart discounts again (since they weren't fully reduced in the item sum above for inclusive)
      // Wait, if cart discounts exist, we need a precise calculation.
      // The easiest way:
      const totalInclusive = context.items.filter(i => i.isTaxInclusive).reduce((sum, i) => sum + i.adjustedAmount, 0)
      const totalExclusive = context.items.filter(i => !i.isTaxInclusive).reduce((sum, i) => sum + i.adjustedAmount, 0)
      
      const cartDiscountRatio = context.subtotal > 0 ? context.totalCartAdjustments / context.subtotal : 0
      
      const effectiveInclusive = totalInclusive * (1 - cartDiscountRatio)
      const effectiveExclusive = totalExclusive * (1 - cartDiscountRatio)
      const exclusiveTax = context.items.filter(i => !i.isTaxInclusive).reduce((sum, i) => sum + i.taxAmount, 0)

      context.grandTotal = effectiveInclusive + effectiveExclusive + exclusiveTax
    } else {
      // Pure exclusive
      context.grandTotal = context.netAmount + context.totalTax
    }

    context.totalSavings = context.totalItemAdjustments + context.totalCartAdjustments

    // STAGE 12: FINANCIAL ROUNDING (Defensive pass for floating point drift)
    context.subtotal = Number(context.subtotal.toFixed(2))
    context.netAmount = Number(context.netAmount.toFixed(2))
    context.totalTax = Number(context.totalTax.toFixed(2))
    context.grandTotal = Number(context.grandTotal.toFixed(2))
    context.totalSavings = Number(context.totalSavings.toFixed(2))
    
    for (const item of context.items) {
      item.lineTotal = Number(item.lineTotal.toFixed(2))
      item.itemAdjustments = Number(item.itemAdjustments.toFixed(2))
      item.adjustedAmount = Number(item.adjustedAmount.toFixed(2))
      item.taxableAmount = Number(item.taxableAmount.toFixed(2))
      item.taxAmount = Number(item.taxAmount.toFixed(2))
    }

    return context
  }
}
