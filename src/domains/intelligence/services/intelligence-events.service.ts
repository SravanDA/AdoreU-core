import { eventBus, EventTypes, type BaseDomainEvent } from "@/lib/events"
import { db } from "@/lib/db"

export function setupIntelligenceEvents() {
  // 1. APPOINTMENT_COMPLETED
  eventBus.on(EventTypes.APPOINTMENT_COMPLETED, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: appointmentId } = event
    
    // Check for VIP At Risk to clear it, since they just visited
    const appt = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    })
    if (!appt) return

    // Dismiss any active 'vip_at_risk' opportunities for this customer
    await db.opportunity.updateMany({
      where: {
        workspaceId,
        type: "vip_at_risk",
        entityId: appt.customerId,
        status: "identified"
      },
      data: { status: "actioned" as never, actionedAt: new Date(), actionedBy: "system" }
    })

    // Check Membership Upsell Opportunity (Mock Logic: if invoice > 1000)
    // Real logic would look at monthly spend
    if (appt.customer?.isVip && appt.customerId) {
      const existing = await db.opportunity.findFirst({
        where: { workspaceId, type: "membership_upsell", entityId: appt.customerId, status: "identified" }
      })
      if (!existing) {
        const customer = await db.customer.findUnique({ where: { id: appt.customerId } })
        const aov = customer && customer.totalVisits > 0 ? Number(customer.lifetimeValue) / customer.totalVisits : 5000
        
        await db.opportunity.create({
          data: {
            workspaceId,
            type: "membership_upsell",
            priority: "medium",
            title: `Membership Upsell: ${appt.customer?.fullName ?? 'Customer'}`,
            description: `${appt.customer?.fullName ?? 'Customer'} is a frequent visitor. A Signature Membership would save them money.`,
            potentialValue: Math.round(aov * 3),
            entityType: "customer",
            entityId: appt.customerId
          }
        })
      }
    }
  })

  // 2. APPOINTMENT_CANCELLED
  eventBus.on(EventTypes.APPOINTMENT_CANCELLED, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: appointmentId } = event
    const appt = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    })
    if (!appt) return

    const aov = appt.customer && appt.customer.totalVisits > 0 ? Number(appt.customer.lifetimeValue) / appt.customer.totalVisits : 3500
    
    // Create Lost Customer Recovery Opportunity
    await db.opportunity.create({
      data: {
        workspaceId,
        type: "lost_customer_recovery",
        priority: "low",
        title: `Recover Lost Client: ${appt.customer?.fullName ?? 'Customer'}`,
        description: `${appt.customer?.fullName ?? 'Customer'} cancelled their appointment and hasn't rebooked.`,
        potentialValue: Math.round(aov),
        entityType: "appointment",
        entityId: appt.id
      }
    })
  })

  // 3. INVOICE_FINALIZED / STOCK_LOW_ALERT
  eventBus.on(EventTypes.STOCK_LOW_ALERT, async (event: BaseDomainEvent) => {
    const { workspaceId, entityId: productId, payload } = event
    
    // Create Low Stock Signal
    await db.signal.create({
      data: {
        workspaceId,
        type: "low_stock",
        severity: "warning",
        title: `Low Stock Alert`,
        description: `Inventory is running low for a tracked retail product.`,
        entityType: "product",
        entityId: productId
      }
    })
  })
}
