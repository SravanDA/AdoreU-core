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
      include: { customer: true, appointmentServices: { include: { service: true } } }
    });
    
    if (!appt) return;

    // Compute estimated price from services since Appointment has no estimatedPrice field
    const estimatedPrice = appt.appointmentServices.reduce(
      (sum, as_) => sum + Number(as_.service.price), 0
    );

    // Create a specific signal for high-value cancellation
    if (estimatedPrice > 3000) {
      await signalManager.emitSignals(workspaceId, [{
        workspaceId,
        domain: "revenue",
        code: "HIGH_VALUE_CANCELLATION",
        severity: "high",
        confidence: 100,
        title: "High Value Cancellation",
        description: `${appt.customer?.fullName ?? 'A customer'} cancelled a ₹${estimatedPrice} appointment.`,
        metrics: { lostValue: estimatedPrice },
        entityType: "appointment",
        entityId: appointmentId
      }]);
    }

    // Re-evaluate capacity since a slot opened up
    await signalGenerators.capacity.generateSignals(workspaceId);
  });

  // 3. INVOICE_FINALIZED — re-evaluate revenue signals after payment
  // ponytail: was EventTypes.INVOICE_PAID which doesn't exist; INVOICE_FINALIZED is the correct event
  eventBus.on(EventTypes.INVOICE_FINALIZED, async (event: BaseDomainEvent) => {
    const { workspaceId } = event;
    // Re-evaluate revenue pacing
    await signalGenerators.revenue.generateSignals(workspaceId);
  });

  // 4. STOCK_LOW_ALERT — convert system alert into intelligence signal
  // ponytail: was EventTypes.INVENTORY_LOW_STOCK which doesn't exist; STOCK_LOW_ALERT is the correct event
  eventBus.on(EventTypes.STOCK_LOW_ALERT, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: itemId } = event;
    
    const item = await db.inventoryItem.findUnique({
      where: { id: itemId },
      include: { product: true }
    });
    if (!item) return;

    // Turn this system event into an intelligence signal
    await signalManager.emitSignals(workspaceId, [{
      workspaceId,
      domain: "inventory",
      code: "STOCK_CRITICAL",
      severity: "high",
      confidence: 100,
      title: "Critical Low Stock",
      description: `${item.product.name} is critically low (${Number(item.currentStock)} remaining).`,
      metrics: { currentStock: Number(item.currentStock), minStock: Number(item.minStock) },
      entityType: "inventory_item",
      entityId: itemId
    }]);
  });
}
