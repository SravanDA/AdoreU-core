// AdoreU — Checkout Engines

import { db } from "@/lib/db"
import { CheckoutState, CheckoutEngine } from "./checkout.pipeline"

export const ContextInitializationEngine: CheckoutEngine = async (state) => {
  const today = new Date()
  
  // Fetch Workspace config for tax settings
  const workspace = await db.workspace.findUnique({ where: { id: state.workspaceId }, select: { taxSettings: true } })
  state.workspace = workspace

  // Fetch Services in Cart
  const serviceIds = state.cart.filter(c => c.type === "service").map(c => c.id)
  if (serviceIds.length > 0) {
    state.dbServices = await db.service.findMany({ where: { id: { in: serviceIds } } })
  }

  // Fetch Products in Cart
  const productIds = state.cart.filter(c => c.type === "product").map(c => c.id)
  if (productIds.length > 0) {
    state.dbProducts = await db.product.findMany({ where: { id: { in: productIds } } })
  }

  // Fetch ServiceProducts for Services in Cart
  if (serviceIds.length > 0) {
    const serviceProducts = await db.serviceProduct.findMany({
      where: { serviceId: { in: serviceIds }, workspaceId: state.workspaceId },
      include: { product: true }
    })
    
    // Attach to state for InventoryEngine to use
    ;(state as any).serviceProducts = serviceProducts
  }

  if (state.customerId) {
    state.activePackages = await db.customerPackage.findMany({
      where: { workspaceId: state.workspaceId, customerId: state.customerId, status: "active", startDate: { lte: today }, expiryDate: { gte: today } },
      include: { package: { include: { packageServices: true } }, redemptions: true }
    })

    state.activeMemberships = await db.customerMembership.findMany({
      where: { workspaceId: state.workspaceId, customerId: state.customerId, status: "active", startDate: { lte: today }, endDate: { gte: today } },
      include: { 
        plan: { include: { benefits: true } },
        usages: { where: { cycleStartDate: { lte: today }, cycleEndDate: { gte: today } } }
      }
    })
  }

  return state
}

export const PackageEngine: CheckoutEngine = async (state) => {
  if (!state.customerId) return state

  let eligiblePackages: any[] = []
  
  // Extract eligible package redemptions
  for (const pkg of state.activePackages) {
    for (const ps of pkg.package.packageServices) {
      let redeemed = 0
      if (ps.serviceId) {
        redeemed = pkg.redemptions.filter((r: any) => r.serviceId === ps.serviceId).length
      } else if (ps.categoryId) {
        redeemed = pkg.redemptions.length
      }
      let remaining = ps.sessionCount - redeemed
      if (remaining > 0) {
        eligiblePackages.push({
          customerPackageId: pkg.id,
          packageName: pkg.package.name,
          serviceId: ps.serviceId,
          categoryId: ps.categoryId,
          remaining
        })
      }
    }
  }

  // Apply to cart
  for (const item of state.cart) {
    item.lineTotal = item.price * item.quantity
    item.discountAmount = 0
    
    if (item.type !== "service") continue

    const dbService = state.dbServices.find(s => s.id === item.id)

    for (let i = 0; i < item.quantity; i++) {
      const pkgMatch = eligiblePackages.find(p => {
        if (p.remaining <= 0) return false
        if (p.serviceId && p.serviceId === item.id) return true
        if (p.categoryId && dbService && p.categoryId === dbService.categoryId) return true
        return false
      })

      if (pkgMatch) {
        pkgMatch.remaining -= 1
        state.packageSavings += item.price
        state.packageRedemptions.push({ customerPackageId: pkgMatch.customerPackageId, serviceId: item.id })
        item.discountAmount += item.price
      }
    }
  }

  return state
}

export const MembershipEngine: CheckoutEngine = async (state) => {
  if (!state.customerId) return state

  let eligibleBenefits: any[] = []
  let globalDiscountPercentage = 0
  let globalDiscountDescription = ""

  for (const mem of state.activeMemberships) {
    for (const b of mem.plan.benefits) {
      let remainingUses = Infinity
      if (b.maxUsesPerCycle) {
        const usage = mem.usages.find((u: any) => u.benefitId === b.id)
        remainingUses = b.maxUsesPerCycle - (usage ? usage.timesUsed : 0)
      }
      if (remainingUses <= 0) continue

      if (b.benefitType === "discount_percentage" && !b.serviceId && !b.categoryId) {
        const value = Number(b.value)
        if (value > globalDiscountPercentage) {
          globalDiscountPercentage = value
          globalDiscountDescription = b.description || `${value}% Discount`
        }
      } else if (b.benefitType === "free_sessions") {
        eligibleBenefits.push({
          customerMembershipId: mem.id,
          benefitId: b.id,
          serviceId: b.serviceId,
          categoryId: b.categoryId,
          remainingUses,
          description: b.description
        })
      }
    }
  }

  // Apply free sessions to cart items that haven't been fully discounted yet
  for (const item of state.cart) {
    if (item.type !== "service") continue
    
    const dbService = state.dbServices.find(s => s.id === item.id)
    
    // Check how many items were NOT covered by packages
    const remainingToDiscount = item.quantity - (item.discountAmount! / item.price)
    
    for (let i = 0; i < remainingToDiscount; i++) {
      const freeSessionMatch = eligibleBenefits.find(b => {
        if (b.remainingUses <= 0) return false
        if (b.serviceId && b.serviceId === item.id) return true
        if (b.categoryId && dbService && b.categoryId === dbService.categoryId) return true
        if (!b.serviceId && !b.categoryId) return true
        return false
      })

      if (freeSessionMatch) {
        freeSessionMatch.remainingUses -= 1
        state.membershipSavings += item.price
        state.membershipUsages.push({ customerMembershipId: freeSessionMatch.customerMembershipId, benefitId: freeSessionMatch.benefitId })
        item.discountAmount! += item.price
        if (!state.membershipDescription) state.membershipDescription = freeSessionMatch.description || "Free Session"
      }
    }
  }

  // Apply Global Percentage Discount to remaining subtotal
  state.subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const billableSubtotal = Math.max(0, state.subtotal - state.packageSavings - state.membershipSavings)
  
  if (globalDiscountPercentage > 0 && billableSubtotal > 0) {
    const percentageAmount = (billableSubtotal * globalDiscountPercentage) / 100
    state.membershipSavings += percentageAmount
    if (!state.membershipDescription) state.membershipDescription = globalDiscountDescription
  }

  return state
}

export const DiscountEngine: CheckoutEngine = async (state) => {
  const billableSubtotal = Math.max(0, state.subtotal - state.packageSavings - state.membershipSavings)

  if (state.manualDiscountType === "percentage") {
    state.manualDiscountAmount = (billableSubtotal * state.manualDiscountValue) / 100
  } else if (state.manualDiscountType === "fixed") {
    state.manualDiscountAmount = state.manualDiscountValue
  }
  
  state.taxableAmount = Math.max(0, billableSubtotal - state.manualDiscountAmount)
  return state
}

export const TaxEngine: CheckoutEngine = async (state) => {
  // P0 Fix: Item-level Tax Brackets
  let defaultTaxRate = 18.0
  if (state.workspace?.taxSettings && typeof state.workspace.taxSettings === 'object' && 'gstRate' in state.workspace.taxSettings) {
    defaultTaxRate = Number((state.workspace.taxSettings as any).gstRate) || 18.0
  }

  state.totalTaxAmount = 0

  for (const item of state.cart) {
    // Determine the exact tax rate for this item
    let itemTaxRate = defaultTaxRate
    if (item.type === "service") {
      const dbSvc = state.dbServices.find(s => s.id === item.id)
      if (dbSvc && dbSvc.taxRate !== null) itemTaxRate = Number(dbSvc.taxRate)
    } else if (item.type === "product") {
      const dbProd = state.dbProducts.find(p => p.id === item.id)
      if (dbProd && dbProd.taxRate !== null) itemTaxRate = Number(dbProd.taxRate)
    } else if (item.type === "membership" || item.type === "package") {
      itemTaxRate = 0 // By default, we might not tax memberships, but let's fallback to default
    }

    item.taxRate = itemTaxRate

    // Calculate item taxable amount (LineTotal - DiscountAmount)
    // For proportional global manual discounts, we would need to spread it.
    // For simplicity, we apply the manual discount globally across taxable items later.
    // However, the cleanest way is:
    // Item Taxable = (ItemPrice * Qty) - ItemSpecificDiscounts (packages/free sessions)
    const itemTaxable = Math.max(0, (item.price * item.quantity) - (item.discountAmount || 0))
    
    // Spread global discounts over remaining itemTaxable proportionally
    const billableSubtotal = state.subtotal - state.packageSavings - (state.cart.reduce((sum, i) => sum + (i.discountAmount || 0), 0))
    const globalDiscounts = state.membershipSavings - (state.cart.reduce((sum, i) => sum + (i.discountAmount || 0), 0)) + state.manualDiscountAmount
    
    let proportion = 1
    if (billableSubtotal > 0) {
      proportion = itemTaxable / billableSubtotal
    }
    
    const finalItemTaxable = Math.max(0, itemTaxable - (globalDiscounts * proportion))
    const itemTaxAmount = (finalItemTaxable * itemTaxRate) / 100
    
    item.taxAmount = itemTaxAmount
    state.totalTaxAmount += itemTaxAmount
  }

  state.grandTotal = Math.round(state.taxableAmount + state.totalTaxAmount)
  return state
}

export const InventoryEngine: CheckoutEngine = async (state) => {
  const consumptions: Record<string, { productId: string, productName: string, quantity: number }> = {}

  // 1. Direct Retail Products
  for (const item of state.cart) {
    if (item.type === "product") {
      if (!consumptions[item.id]) {
        consumptions[item.id] = { productId: item.id, productName: item.name, quantity: 0 }
      }
      consumptions[item.id].quantity += item.quantity
    }
  }

  // 2. Service Consumption
  const serviceProducts = (state as any).serviceProducts || []
  for (const item of state.cart) {
    if (item.type === "service") {
      const sps = serviceProducts.filter((sp: any) => sp.serviceId === item.id)
      for (const sp of sps) {
        if (!consumptions[sp.productId]) {
          consumptions[sp.productId] = { productId: sp.productId, productName: sp.product.name, quantity: 0 }
        }
        consumptions[sp.productId].quantity += (Number(sp.quantityConsumed) * item.quantity)
      }
    }
  }

  state.inventoryConsumption = Object.values(consumptions)
  return state
}
