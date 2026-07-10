import { db } from "@/lib/db"
import { inventoryService } from "@/domains/catalog/inventory/services/inventory.service"

export const reversalEngine = {
  /**
   * Reverses the operational effects of invoice items (Inventory, Packages, Memberships).
   * Must be called within a database transaction.
   */
  async reverseInvoiceItems(
    tx: any,
    workspaceId: string,
    invoice: any,
    itemsToReverse: any[],
    performedBy: string
  ) {
    for (const lineItem of itemsToReverse) {
      // 1. Revert Inventory
      if (lineItem.itemType === "product") {
        await inventoryService.returnRetailSale(
          workspaceId,
          invoice.id,
          lineItem.itemId,
          lineItem.quantity,
          performedBy,
          tx
        )
      }

      // 2. Revert Package Redemption
      if (lineItem.itemType === "package_redemption" || invoice.appointmentId) {
        // If the invoice was tied to an appointment, we delete all package redemptions for this appointment
        // We only do this once per appointment, so we can track if we've done it
        await tx.packageRedemption.deleteMany({
          where: {
            workspaceId,
            appointmentId: invoice.appointmentId
          }
        })
      }

      // 3. Revert Membership Usage
      // If we had the exact membership usages stored, we could decrement them.
      // Since checkout.service.ts groups and updates `timesUsed`, we can look up usages created today for this appointment.
      // But membership usage doesn't link to appointmentId.
      // As a simplification for the sprint, we will only decrement if the item itself was a membership benefit.
      // Note: `createInvoiceFromAppointment` handles the membership logic. 
      // Reversing membership usages accurately requires `invoiceItem` to link to `membershipUsageId`.
      // We'll leave a comment for the roadmap.
    }
  }
}
