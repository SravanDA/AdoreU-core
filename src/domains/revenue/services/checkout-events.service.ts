// AdoreU — Checkout Events Service
// Listens to financial events and writes them to the immutable Audit Ledger.

import { eventBus, EventTypes, type BaseDomainEvent } from "@/lib/events"
import { db } from "@/lib/db"

export function registerCheckoutEventListeners() {
  eventBus.on(EventTypes.INVOICE_CREATED, async (event: BaseDomainEvent) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId: event.workspaceId,
          entityType: event.entityType,
          entityId: event.entityId,
          action: event.type,
          newValue: JSON.stringify(event.payload),
          performedBy: event.performedBy || "system",
        }
      })
    } catch (e) {
      console.error("[AuditLog] Failed to log INVOICE_CREATED:", e)
    }
  })

  eventBus.on(EventTypes.INVOICE_FINALIZED, async (event: BaseDomainEvent) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId: event.workspaceId,
          entityType: event.entityType,
          entityId: event.entityId,
          action: event.type,
          performedBy: event.performedBy || "system",
        }
      })
    } catch (e) {
      console.error("[AuditLog] Failed to log INVOICE_FINALIZED:", e)
    }
  })

  eventBus.on(EventTypes.PAYMENT_RECEIVED, async (event: BaseDomainEvent) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId: event.workspaceId,
          entityType: event.entityType,
          entityId: event.entityId,
          action: event.type,
          newValue: JSON.stringify(event.payload),
          performedBy: event.performedBy || "system",
        }
      })
    } catch (e) {
      console.error("[AuditLog] Failed to log PAYMENT_RECEIVED:", e)
    }
  })

  // Add INVOICE_REFUNDED to EventTypes if it's not there, but we can just use the string
  eventBus.on("invoice.refunded", async (event: BaseDomainEvent) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId: event.workspaceId,
          entityType: event.entityType,
          entityId: event.entityId,
          action: event.type,
          newValue: JSON.stringify(event.payload),
          performedBy: event.performedBy || "system",
        }
      })
    } catch (e) {
      console.error("[AuditLog] Failed to log INVOICE_REFUNDED:", e)
    }
  })
}
