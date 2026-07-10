import { db } from "@/lib/db"

export const commissionEngine = {
  /**
   * Calculates and persists Staff Commissions for an invoice.
   * Must be called inside the checkout transaction.
   */
  async calculateAndPersistCommissions(tx: any, workspaceId: string, invoice: any, items: any[]) {
    // Collect all unique staff IDs who sold something
    const staffIds = new Set<string>()
    for (const item of items) {
      if (item.soldByStaffId) staffIds.add(item.soldByStaffId)
    }

    if (staffIds.size === 0) return // No commissions to calculate

    // Idempotency guard: Prevent duplicate commissions if transaction retries
    const existingCommissions = await tx.commissionLedger.findFirst({
      where: { workspaceId, invoiceId: invoice.id }
    })
    if (existingCommissions) return // Already calculated and persisted

    const today = new Date()

    // Fetch all active commission rules for these Team Member members
    const rules = await tx.staffCommissionRule.findMany({
      where: {
        workspaceId,
        staffId: { in: Array.from(staffIds) },
        effectiveFrom: { lte: today },
        OR: [
          { effectiveTo: null },
          { effectiveTo: { gte: today } }
        ]
      }
    })

    // Prepare to fetch categories to match rules
    const serviceIds = items.filter(i => i.itemType === "service").map(i => i.itemId)
    const productIds = items.filter(i => i.itemType === "product").map(i => i.itemId)
    
    const services = serviceIds.length > 0 ? await tx.service.findMany({ where: { id: { in: serviceIds } }, select: { id: true, categoryId: true } }) : []
    const products = productIds.length > 0 ? await tx.product.findMany({ where: { id: { in: productIds } }, select: { id: true, categoryId: true } }) : []

    const itemCategoryMap = new Map<string, string | null>()
    services.forEach((s: any) => itemCategoryMap.set(s.id, s.categoryId))
    products.forEach((p: any) => itemCategoryMap.set(p.id, p.categoryId))

    const commissionRecords = []

    for (const item of items) {
      if (!item.soldByStaffId) continue

      const staffRules = rules.filter((r: any) => r.staffId === item.soldByStaffId)
      if (staffRules.length === 0) continue

      const categoryId = itemCategoryMap.get(item.itemId)

      // Find the most specific rule first (category match), else fallback to generic rule
      let applicableRule = staffRules.find((r: any) => r.categoryId === categoryId)
      if (!applicableRule) {
        applicableRule = staffRules.find((r: any) => !r.categoryId)
      }

      if (!applicableRule) continue

      let commissionAmount = 0
      const taxableBase = Math.max(0, Number(item.totalPrice) - Number(item.taxAmount)) // Calculate commission on pre-tax amount? Usually yes. Let's use totalPrice for now as it's common.
      const baseAmount = Number(item.totalPrice) // We use totalPrice (post-discount) as base

      if (applicableRule.commissionType === "percentage") {
        commissionAmount = (baseAmount * Number(applicableRule.rate)) / 100
      } else if (applicableRule.commissionType === "fixed") {
        commissionAmount = Number(applicableRule.rate) * item.quantity
      }

      if (commissionAmount > 0) {
        commissionRecords.push({
          workspaceId,
          staffId: item.soldByStaffId,
          invoiceId: invoice.id,
          invoiceItemId: item.id,
          amount: commissionAmount,
          status: "draft",
        })
      }
    }

    if (commissionRecords.length > 0) {
      await tx.commissionLedger.createMany({
        data: commissionRecords
      })
    }
  }
}
