import { eventBus, EventTypes } from "@/lib/events"

export function registerGuestListeners() {
  eventBus.on("customer.created", async (payload: any) => {
    // Sync to Mailchimp if applicable
    try {
      const { MailchimpService } = await import("@/domains/integrations/providers/mailchimp.provider")
      const mc = new MailchimpService(payload.workspaceId)
      
      const { db } = await import("@/lib/db")
      const customer = await db.customer.findUnique({ where: { id: payload.entityId } })
      
      if (customer && customer.email && customer.marketingOptIn) {
        const parts = customer.fullName.split(' ')
        await mc.syncSubscriber(
          customer.email,
          parts[0],
          parts.slice(1).join(' ') || "",
          customer.tags
        )
      }
    } catch (err: any) {
      console.warn(`[GuestListener] Mailchimp sync failed: ${err.message}`)
    }
  })

  eventBus.on("visit.created", async (_payload: any) => {
    // Barebones OS mode
  })

  eventBus.on(EventTypes.GUEST_CHURNED, async (_payload: any) => {
    // Barebones OS mode
  })

  eventBus.on(EventTypes.INVOICE_FINALIZED, async (eventPayload: any) => {
    const { workspaceId, payload } = eventPayload;
    if (payload && payload.customerId) {
      import("@/domains/guest/services/health.service").then(({ healthService }) => {
        healthService.processFinalizedInvoice(workspaceId, payload.customerId, Number(payload.totalAmount || 0))
          .catch(console.error);
      });
    }
  })

  eventBus.on(EventTypes.GUEST_RISK_LEVEL_CHANGED, async (_payload: any) => {
    // Barebones OS mode
  })

  // No-show: penalize customer health
  eventBus.on(EventTypes.APPOINTMENT_NO_SHOW, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")
      const appt = await db.appointment.findUnique({
        where: { id: event.entityId },
        include: { customer: true }
      })
      if (!appt || !appt.customerId) return

      // Apply health penalty
      const { healthService } = await import("@/domains/guest/services/health.service")
      await healthService.updateHealthScoreFromEvent(event.workspaceId, appt.customerId, EventTypes.APPOINTMENT_NO_SHOW, {})
    } catch (err) {
      console.error("[Guest Listener] No-show handler error:", err)
    }
  })

  // Cancellation: penalize customer health
  eventBus.on(EventTypes.APPOINTMENT_CANCELLED, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")
      const appt = await db.appointment.findUnique({
        where: { id: event.entityId },
        include: { customer: true }
      })
      if (!appt || !appt.customerId) return

      // Apply health penalty
      const { healthService } = await import("@/domains/guest/services/health.service")
      await healthService.updateHealthScoreFromEvent(event.workspaceId, appt.customerId, EventTypes.APPOINTMENT_CANCELLED, {})
    } catch (err) {
      console.error("[Guest Listener] Cancellation handler error:", err)
    }
  })

  // VIP status changed: notify all staff
  eventBus.on(EventTypes.CUSTOMER_VIP_STATUS_CHANGED, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")
      const customer = await db.customer.findUnique({ where: { id: event.entityId } })
      if (!customer) return

      const isNowVip = event.payload?.newVip === true
      const staff = await db.teamMember.findMany({
        where: { workspaceId: event.workspaceId, status: "active" }
      })

      for (const member of staff) {
        if (member.userId) {
          await db.notification.create({
            data: {
              workspaceId: event.workspaceId,
              userId: member.userId,
              type: isNowVip ? "success" : "info",
              title: isNowVip ? "New VIP Guest" : "VIP Status Removed",
              body: isNowVip
                ? `${customer.fullName} has been elevated to VIP status.`
                : `${customer.fullName}'s VIP status has been removed.`,
              actionUrl: `/customers/${customer.id}`
            }
          })
        }
      }
    } catch (err) {
      console.error("[Guest Listener] VIP status change handler error:", err)
    }
  })

  // Invoice refunded: reverse the LTV adjustment and re-evaluate health
  eventBus.on(EventTypes.INVOICE_REFUNDED, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")
      const invoice = await db.invoice.findUnique({ where: { id: event.entityId } })
      if (!invoice || !invoice.customerId) return

      const refundAmount = Number(event.payload?.amount || 0)
      if (refundAmount <= 0) return

      // Reverse LTV
      const customer = await db.customer.findUnique({ where: { id: invoice.customerId } })
      if (!customer) return

      const newLtv = Math.max(0, Number(customer.lifetimeValue) - refundAmount)
      await db.customer.update({
        where: { id: invoice.customerId },
        data: { lifetimeValue: newLtv }
      })

      // Re-evaluate health with updated LTV
      const { healthScoringService } = await import("@/domains/guest/services/health-scoring.service")
      await healthScoringService.evaluateCustomer(event.workspaceId, invoice.customerId)
    } catch (err) {
      console.error("[Guest Listener] Refund handler error:", err)
    }
  })

  // Feedback received: update health score from feedback sentiment
  eventBus.on(EventTypes.FEEDBACK_RECEIVED, async (event: any) => {
    try {
      const { db } = await import("@/lib/db")
      const feedback = await (db as any).visitFeedback?.findUnique({
        where: { id: event.entityId },
        include: { visit: true }
      })
      if (!feedback || !feedback.visit?.customerId) return

      const { healthService } = await import("@/domains/guest/services/health.service")
      const sentiment = feedback.rating >= 4 ? "positive" : feedback.rating <= 2 ? "negative" : "neutral"
      await healthService.updateHealthScoreFromEvent(
        event.workspaceId,
        feedback.visit.customerId,
        EventTypes.FEEDBACK_SUBMITTED,
        { sentiment }
      )
    } catch (err) {
      console.error("[Guest Listener] Feedback handler error:", err)
    }
  })
}
