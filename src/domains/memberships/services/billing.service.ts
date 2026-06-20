import { db } from "@/lib/db"

export const billingService = {
  /**
   * Processes automated recurring billing for all active memberships
   * where the endDate is on or before today.
   */
  async processDailyRenewals() {
    console.log("[BillingService] Starting daily membership renewals processing")
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Normalize to midnight for accurate date comparison

    // 1. Find all eligible memberships
    // Memberships that are active and their end date is today or earlier
    const expiringMemberships = await db.customerMembership.findMany({
      where: {
        status: "active",
        endDate: {
          lte: today,
        },
      },
      include: {
        plan: true,
        customer: true,
      },
    })

    console.log(`[BillingService] Found ${expiringMemberships.length} memberships eligible for renewal`)

    const results = {
      successful: 0,
      failed: 0,
      errors: [] as { id: string; error: string }[],
    }

    for (const membership of expiringMemberships) {
      try {
        await db.$transaction(async (tx) => {
          // Calculate the new end date by adding validityDays to the CURRENT end date
          // This preserves the cycle and prevents revenue leakage if the cron runs late
          const newEndDate = new Date(membership.endDate)
          newEndDate.setDate(newEndDate.getDate() + membership.plan.validityDays)

          // Generate an Invoice Number
          const invoiceCount = await tx.invoice.count({
            where: { workspaceId: membership.workspaceId },
          })
          const invoiceNumber = `INV-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, "0")}-${(invoiceCount + 1).toString().padStart(4, "0")}`

          // 2. Create the simulated Invoice
          const invoice = await tx.invoice.create({
            data: {
              workspaceId: membership.workspaceId,
              customerId: membership.customerId,
              invoiceNumber,
              subtotal: membership.plan.price,
              totalAmount: membership.plan.price,
              amountPaid: membership.plan.price, // Simulated auto-debit
              balanceDue: 0,
              status: "paid",
              items: {
                create: {
                  workspaceId: membership.workspaceId,
                  itemType: "membership",
                  itemId: membership.plan.id,
                  itemName: `Renewal: ${membership.plan.name}`,
                  quantity: 1,
                  unitPrice: membership.plan.price,
                  totalPrice: membership.plan.price,
                },
              },
            },
          })

          // 3. Create the mocked Payment (simulating a saved card auto-debit)
          await tx.payment.create({
            data: {
              workspaceId: membership.workspaceId,
              invoiceId: invoice.id,
              amount: membership.plan.price,
              method: "card",
              status: "completed",
              referenceId: `AUTO-DEBIT-${Date.now()}`,
            },
          })

          // 4. Update the Membership to the next cycle
          await tx.customerMembership.update({
            where: { id: membership.id },
            data: {
              endDate: newEndDate,
              renewedAt: new Date(),
              paidAmount: {
                increment: membership.plan.price, // Accumulate the total LTV of this membership
              },
            },
          })

          // 5. Log the Interaction in the Relationship Hub Timeline
          await tx.interactionLog.create({
            data: {
              workspaceId: membership.workspaceId,
              customerId: membership.customerId,
              type: "note",
              direction: "internal",
              content: `Automated Membership Renewal: ${membership.plan.name} renewed successfully. Charged ₹${membership.plan.price.toString()}. Next cycle ends on ${newEndDate.toLocaleDateString()}.`,
            },
          })

          // 6. Optional: Update Customer's total LTV
          await tx.customer.update({
            where: { id: membership.customerId },
            data: {
              lifetimeValue: {
                increment: membership.plan.price,
              },
            },
          })
        })

        results.successful++
      } catch (error: any) {
        console.error(`[BillingService] Failed to renew membership ${membership.id}:`, error)
        results.failed++
        results.errors.push({ id: membership.id, error: error.message })
      }
    }

    console.log(`[BillingService] Processing complete. Success: ${results.successful}, Failed: ${results.failed}`)
    return results
  },
}
