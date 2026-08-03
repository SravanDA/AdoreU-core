import { CartItemContext, PricingSessionContext } from "./types"
import { Prisma } from "@prisma/client"

export const adjustmentEngine = {
  /**
   * Stage 8: Resolve Stacking
   * This engine is responsible for computing the exact monetary value of all approved adjustments,
   * handling priority sorting, exclusion rules, and compounding logic.
   */
  resolveStacking(context: PricingSessionContext): PricingSessionContext {
    // 1. Sort adjustments by priority (lowest number = highest priority, evaluated first)
    const sortedAdjustments = [...context.approvedAdjustments].sort((a, b) => a.priority - b.priority)
    
    // Reset item adjustment accumulators
    for (const item of context.items) {
      item.itemAdjustments = 0
    }
    context.totalCartAdjustments = 0
    context.totalItemAdjustments = 0

    // Keep track of exclusive groups applied
    const appliedExclusiveGroups = new Set<string>()
    let cartIsExcluded = false

    for (const adj of sortedAdjustments) {
      // If a cart-level exclusive adjustment was applied, we stop processing further discounts
      if (cartIsExcluded && adj.type === "discount") {
        adj.status = "rejected"
        adj.reasonNote = "Blocked by a higher-priority exclusive discount"
        continue
      }

      // Check stacking group exclusivity
      if (adj.stackingGroup) {
        if (adj.isExclusive && appliedExclusiveGroups.has(adj.stackingGroup)) {
          adj.status = "rejected"
          adj.reasonNote = `Blocked by exclusivity rule for group: ${adj.stackingGroup}`
          continue
        }
      }

      let adjustmentComputedValue = 0

      if (adj.scope === "item" || adj.scope === "category") {
        const targetIds = (adj.targetItemIds as string[]) || []
        
        for (const item of context.items) {
          // If no specific targets, it applies to all items (unless it's category scoped, which we simplify here)
          if (targetIds.length > 0 && !targetIds.includes(item.id)) {
            continue
          }

          const baseForDiscount = item.lineTotal - item.itemAdjustments
          if (baseForDiscount <= 0) continue

          let itemDiscount = 0
          if (adj.mode === "percentage") {
            itemDiscount = baseForDiscount * (Number(adj.value) / 100)
          } else if (adj.mode === "fixed_amount") {
            // Distribute fixed amount if applied across multiple items, or just apply it
            itemDiscount = Number(adj.value) // Simplified for MVP
          } else if (adj.mode === "new_price") {
            itemDiscount = baseForDiscount - Number(adj.value)
          } else if (adj.mode === "free") {
            itemDiscount = baseForDiscount
          }

          // Cap item discount at base
          itemDiscount = Math.min(itemDiscount, baseForDiscount)
          
          item.itemAdjustments += itemDiscount
          item.appliedAdjustments.push(adj)
          adjustmentComputedValue += itemDiscount
        }
      } else if (adj.scope === "cart") {
        // Cart level adjustments are NOT distributed to items
        // They apply to the net subtotal (after item discounts)
        const cartBase = context.subtotal - context.totalItemAdjustments - context.totalCartAdjustments
        
        if (adj.mode === "percentage") {
          adjustmentComputedValue = cartBase * (Number(adj.value) / 100)
        } else if (adj.mode === "fixed_amount") {
          adjustmentComputedValue = Number(adj.value)
        }

        // Cap at cart base
        adjustmentComputedValue = Math.min(adjustmentComputedValue, cartBase)
        context.totalCartAdjustments += adjustmentComputedValue

        if (adj.isExclusive) {
          cartIsExcluded = true
        }
      }

      adj.computedAmount = new Prisma.Decimal(adjustmentComputedValue)
      
      if (adj.stackingGroup && adj.isExclusive) {
        appliedExclusiveGroups.add(adj.stackingGroup)
      }
    }

    // Compute Stage 8 outputs
    context.totalItemAdjustments = context.items.reduce((sum, item) => sum + item.itemAdjustments, 0)
    
    for (const item of context.items) {
      item.adjustedAmount = Math.max(0, item.lineTotal - item.itemAdjustments)
    }

    return context
  }
}
