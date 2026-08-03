import { db } from "@/lib/db"
import { Prisma } from "@prisma/client"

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

    // Fetch all active commission rules for these Team Members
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

    // Fetch product consumptions for backbar deductions if appointment exists
    let productConsumptions: any[] = []
    if (invoice.appointmentId) {
      productConsumptions = await tx.productConsumption.findMany({
        where: {
          workspaceId,
          execution: { appointmentId: invoice.appointmentId }
        },
        include: { execution: true }
      })
    }

    // Fetch PayRun to calculate sliding scale revenue thresholds
    // Assuming monthly pay runs starting on 1st of month for sliding scale calculation
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    
    // We need to calculate how much revenue each staff member has generated this month
    // to determine their sliding scale tier.
    const staffRevenueThisMonth = new Map<string, number>()
    for (const staffId of staffIds) {
      const ledgers = await tx.commissionLedger.findMany({
        where: {
          workspaceId,
          staffId,
          createdAt: { gte: currentMonthStart }
        },
        select: { netCommissionableAmount: true } // use net as revenue basis
      })
      const totalRev = ledgers.reduce((acc: number, l: any) => acc + Number(l.netCommissionableAmount || 0), 0)
      staffRevenueThisMonth.set(staffId, totalRev)
    }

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
      const baseAmount = Number(item.totalPrice) // We use totalPrice (post-discount) as base
      let deductionAmount = 0

      // Deduct Backbar Cost if enabled and item is a service
      if (applicableRule.deductBackbarCost && item.itemType === "service") {
        const itemConsumptions = productConsumptions.filter((pc: any) => 
          pc.execution.serviceId === item.itemId && 
          pc.execution.staffId === item.soldByStaffId
        )
        deductionAmount = itemConsumptions.reduce((acc: number, pc: any) => 
          acc + (Number(pc.quantityConsumed) * Number(pc.unitCostSnapshot)), 0)
      }

      const netCommissionableAmount = Math.max(0, baseAmount - deductionAmount)

      // Determine applicable rate (check sliding scales first)
      let currentRate = Number(applicableRule.rate)
      
      if (applicableRule.slidingScaleTiers && Array.isArray(applicableRule.slidingScaleTiers) && applicableRule.slidingScaleTiers.length > 0) {
        const staffRevenue = staffRevenueThisMonth.get(item.soldByStaffId) || 0
        const tiers = applicableRule.slidingScaleTiers as { threshold: number, rate: number }[]
        // Sort ascending by threshold
        tiers.sort((a, b) => a.threshold - b.threshold)
        
        for (const tier of tiers) {
          if (staffRevenue >= tier.threshold) {
            currentRate = tier.rate
          }
        }
      }

      if (applicableRule.commissionType === "percentage") {
        commissionAmount = (netCommissionableAmount * currentRate) / 100
      } else if (applicableRule.commissionType === "fixed") {
        commissionAmount = currentRate * item.quantity // fixed is per quantity, no deductions apply really
      }

      if (commissionAmount > 0) {
        commissionRecords.push({
          workspaceId,
          staffId: item.soldByStaffId,
          invoiceId: invoice.id,
          invoiceItemId: item.id,
          amount: commissionAmount,
          deductionAmount: deductionAmount,
          netCommissionableAmount: netCommissionableAmount,
          status: "pending",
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
