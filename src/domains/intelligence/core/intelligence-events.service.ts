// @ts-nocheck
import { eventBus, EventTypes, type BaseDomainEvent } from "@/lib/events";
import { db } from "@/lib/db";
import { signalGenerators } from "./signal-generators";
import { signalManager } from "./signal-manager.service";

export function setupIntelligenceEvents() {
  // 1. APPOINTMENT_COMPLETED
  eventBus.on(EventTypes.APPOINTMENT_COMPLETED, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: appointmentId } = event;
    
    // Clear VIP overdue signal if they just visited
    const appt = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    });
    if (!appt) return;

    await db.signal.updateMany({
      where: {
        workspaceId,
        type: "VIP_OVERDUE",
        entityId: appt.customerId,
        status: "active"
      },
      data: { status: "dismissed" as never, dismissedAt: new Date() }
    });
    
    // Re-evaluate retention and revenue signals based on new data
    await signalGenerators.retention.generateSignals(workspaceId);
    await signalGenerators.revenue.generateSignals(workspaceId);
  });

  // 2. APPOINTMENT_CANCELLED
  eventBus.on(EventTypes.APPOINTMENT_CANCELLED, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: appointmentId } = event;
    
    const appt = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    });
    
    if (!appt) return;

    // Create a specific signal for high-value cancellation
    if (appt.estimatedPrice && Number(appt.estimatedPrice) > 3000) {
      await signalManager.emitSignals(workspaceId, [{
        workspaceId,
        domain: "revenue",
        code: "HIGH_VALUE_CANCELLATION",
        severity: "high",
        confidence: 100,
        title: "High Value Cancellation",
        description: `${appt.customer?.fullName ?? 'A customer'} cancelled a ₹${Number(appt.estimatedPrice)} appointment.`,
        metrics: { lostValue: Number(appt.estimatedPrice) },
        entityType: "appointment",
        entityId: appointmentId
      }]);
    }

    // Re-evaluate capacity since a slot opened up
    await signalGenerators.capacity.generateSignals(workspaceId);
  });

  // 3. INVOICE_PAID
  eventBus.on(EventTypes.INVOICE_PAID, async (event: BaseDomainEvent) => {
    const { workspaceId } = event;
    // Re-evaluate revenue pacing
    await signalGenerators.revenue.generateSignals(workspaceId);
  });

  // 4. STOCK_LOW_ALERT
  eventBus.on(EventTypes.INVENTORY_LOW_STOCK, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: itemId } = event;
    
    const item = await db.inventoryItem.findUnique({ where: { id: itemId } });
    if (!item) return;

    // Turn this system event into an intelligence signal
    await signalManager.emitSignals(workspaceId, [{
      workspaceId,
      domain: "inventory",
      code: "STOCK_CRITICAL",
      severity: "high",
      confidence: 100,
      title: "Critical Low Stock",
      description: `${item.name} is critically low (${item.currentStock} remaining).`,
      metrics: { currentStock: item.currentStock, minStock: item.minStock },
      entityType: "inventory_item",
      entityId: itemId
    }]);
  });
}
