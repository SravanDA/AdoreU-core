// Database test helpers
import { db } from '@/lib/db'

// Helper to clear a workspace for tests
export async function clearWorkspaceData(workspaceId: string) {
  if (!workspaceId) return;
  await db.payment.deleteMany({ where: { workspaceId } })
  await db.stockMovement.deleteMany({ where: { workspaceId } })
  await db.invoiceItem.deleteMany({ where: { invoice: { workspaceId } } })
  await db.invoice.deleteMany({ where: { workspaceId } })
  await db.customer.deleteMany({ where: { workspaceId } })
  await db.inventoryItem.deleteMany({ where: { workspaceId } })
  await db.product.deleteMany({ where: { workspaceId } })
  await db.serviceProduct.deleteMany({ where: { workspaceId } })
  await db.appointment.deleteMany({ where: { workspaceId } })
  await db.domainEvent.deleteMany({ where: { workspaceId } })
  await db.workspace.delete({ where: { id: workspaceId } })
}
