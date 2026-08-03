import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"
import { eventBus, EventTypes } from "@/lib/events"

export const opportunityEngine = {
  /**
   * Scans active appointments for the day to detect Upsell, Package, Membership, and Journey opportunities.
   */
  async scanDailyOpportunities(workspaceId: string, date: Date) {
    const start = new Date(date)
    start.setHours(0, 0, 0, 0)
    const end = new Date(date)
    end.setHours(23, 59, 59, 999)

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: start, lte: end },
        status: { in: ["booked", "confirmed", "checked_in"] }
      },
      include: {
        customer: true,
        appointmentServices: {
          include: { service: true }
        }
      }
    })

    const opportunities = []

    for (const rawAppt of appointments) {
      const appt = rawAppt as any;
      // 1. Membership Opportunity
      if (appt.customer) {
        // Query active entitlements for this customer
        const activeEntitlements = await db.customerEntitlement.count({
          where: {
            ownerId: appt.customerId,
            status: "active"
          }
        });

        if (activeEntitlements === 0) {
          const totalValue = appt.appointmentServices.reduce((sum: number, s: any) => sum + Number(s.service.price), 0)
          if (totalValue > 3000) { // Example threshold
            opportunities.push({
              type: "membership_upsell",
              customerId: appt.customerId,
              appointmentId: appt.id,
              description: `Guest spending $${await formatCurrencyServer(totalValue.toLocaleString("en-IN"))} today. Prime candidate for Elite Membership.`
            })
            
            await eventBus.emit("OPPORTUNITY_DETECTED", {
              type: "OPPORTUNITY_DETECTED",
              workspaceId,
              entityType: "customer",
              entityId: appt.customerId,
              timestamp: new Date(),
              payload: { type: "membership_upsell", value: totalValue }
            })
          }
        }
      }

      // 2. Journey Opportunity
      // (Simplified logic: if they book a "Repair" service, pitch a Repair Journey)
      const hasRepairService = appt.appointmentServices.some((s: any) => s.service.name.toLowerCase().includes("repair"))
      if (hasRepairService) {
         opportunities.push({
            type: "journey_pitch",
            customerId: appt.customerId,
            appointmentId: appt.id,
            description: `Guest booked a Repair service. Pitch the 6-week Hair Recovery Journey.`
         })
      }
    }

    return opportunities
  }
}
