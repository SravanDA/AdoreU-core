import { eventBus, EventTypes } from "@/lib/events"
import { QuickBooksService } from "@/domains/integrations/providers/quickbooks.provider"

export function registerRevenueListeners() {
  eventBus.on(EventTypes.INVOICE_FINALIZED, async (payload: any) => {
    try {
      const qb = new QuickBooksService(payload.workspaceId)
      
      // In a real implementation, we would fetch the full invoice from the DB
      // using payload.entityId (which is the invoice ID).
      // Here we pass the raw payload structure expected by the stub provider.
      await qb.syncInvoice({
        id: payload.entityId,
        customerId: payload.payload?.customerId,
        total: payload.payload?.total || 0,
        tax: payload.payload?.tax || 0,
        date: new Date().toISOString()
      })
      
    } catch (err: any) {
      // We explicitly don't throw here to avoid crashing the event bus or holding up the process
      console.warn(`[RevenueListeners] QuickBooks sync skipped or failed: ${err.message}`)
    }
  })
}
