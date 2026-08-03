// AdoreU — Automation Orchestrator Service
// Source: APEX-05 Event-Driven Automation

import { logger } from "@/lib/logger"
import { publishEvent, EventTypes } from "@/lib/events"
import { communicationEngine } from "@/domains/communication/services/communication.service"
import { reminderService } from "@/domains/scheduling/services/reminder.service"

class AutomationOrchestrator {
  
  /**
   * Orchestrates the post-appointment workflows
   */
  async handleAppointmentCompleted(event: any) {
    logger.info("[Automation] Appointment Completed. Evaluating Post-Visit Automations.", event)
    
    // ponytail: normalize payload — customerId lives at event.payload.customerId, appointmentId is event.entityId
    const normalized = {
      workspaceId: event.workspaceId,
      customerId: event.payload?.customerId,
      appointmentId: event.entityId,
    }
    
    // 1. Trigger Post-Visit Follow-Up Workflow
    await this.schedulePostVisitFollowUp(normalized)
    
    // 2. Evaluate if a review should be requested
    if (this.shouldRequestReview(normalized)) {
      await this.scheduleReviewRequest(normalized)
    }
  }

  /**
   * Orchestrates the appointment booking workflows
   */
  async handleAppointmentBooked(event: any) {
    logger.info("[Automation] Appointment Booked. Sending Confirmation.", event)
    
    const customerId = event.payload?.customerId
    const appointmentId = event.entityId
    const startsAt = event.payload?.startsAt || event.payload?.newStartsAt

    // Trigger immediate confirmation
    await this.sendConfirmation({ workspaceId: event.workspaceId, customerId, startsAt })

    // Schedule delayed reminders (24h, 2h, 30m)
    if (startsAt) {
      await reminderService.scheduleReminders(
        event.workspaceId,
        appointmentId,
        new Date(startsAt),
        customerId
      )
    }
  }

  /**
   * Orchestrates the appointment rescheduled workflows
   */
  async handleAppointmentTimeChanged(event: any) {
    logger.info("[Automation] Appointment Rescheduled. Updating Reminders.", event)
    
    const appointmentId = event.entityId
    await reminderService.cancelReminders(appointmentId)

    const customerId = event.payload?.customerId
    const startsAt = event.payload?.newStartsAt

    if (startsAt) {
      await reminderService.scheduleReminders(
        event.workspaceId,
        appointmentId,
        new Date(startsAt),
        customerId
      )
    }
  }

  /**
   * Orchestrates the appointment cancelled workflows
   */
  async handleAppointmentCancelled(event: any) {
    logger.info("[Automation] Appointment Cancelled. Cancelling Reminders.", event)
    
    await reminderService.cancelReminders(event.entityId)
  }

  /**
   * Orchestrates inventory workflows
   */
  async handleStockAdjusted(payload: any) {
    logger.info("[Automation] Stock Adjusted. Evaluating Thresholds.", payload)
    
    // If below threshold, emit LOW_STOCK_ALERT
    if (payload.currentQuantity <= payload.minThreshold) {
      await publishEvent({
        type: EventTypes.STOCK_LOW_ALERT,
        workspaceId: payload.workspaceId,
        entityType: "product",
        entityId: payload.productId,
        payload: {
          productId: payload.productId,
          currentQuantity: payload.currentQuantity,
          minThreshold: payload.minThreshold
        }
      })
    }
  }

  /**
   * Handles Low Stock Alert Automation
   */
  async handleLowStockAlert(payload: any) {
    logger.info("[Automation] Low Stock Detected. Preparing Purchase Order Recommendation.", payload)
    // In a full implementation, this would create a draft PO and notify the manager
  }
  
  /**
   * Handles At-Risk Guest Recovery Automation
   */
  async handleGuestAtRisk(event: any) {
    logger.info("[Automation] Guest At Risk Detected. Preparing AI Recovery Action.", event)
    // ponytail: customerId is either explicitly passed or is the entityId (the entity IS the customer)
    const customerId = event.customerId || event.entityId
    if (!customerId) return;
    await communicationEngine.dispatch({
      workspaceId: event.workspaceId,
      customerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context: "It's been a while, we miss you!" }
    }).catch(e => logger.error("Failed to dispatch recovery", e))
  }

  // --- Internal Stub Methods ---

  private async schedulePostVisitFollowUp(ctx: { workspaceId: string, customerId?: string, appointmentId?: string }) {
    if (!ctx.customerId) return;
    logger.info(`[Automation] Scheduled Follow-Up for Appointment: ${ctx.appointmentId}`)
    await communicationEngine.dispatch({
      workspaceId: ctx.workspaceId,
      customerId: ctx.customerId,
      channel: "whatsapp",
      templateName: "post_visit_thank_you",
      variables: {}
    }).catch(e => logger.error("Failed to dispatch follow up", e))
  }

  private shouldRequestReview(_ctx: any): boolean {
    return true // Simplified for prototype
  }

  private async scheduleReviewRequest(ctx: { workspaceId: string, customerId?: string, appointmentId?: string }) {
    if (!ctx.customerId) return;
    logger.info(`[Automation] Scheduled Review Request for Appointment: ${ctx.appointmentId}`)
    await communicationEngine.dispatch({
      workspaceId: ctx.workspaceId,
      customerId: ctx.customerId,
      channel: "whatsapp",
      templateName: "review_request",
      variables: {}
    }).catch(e => logger.error("Failed to dispatch review request", e))
  }

  private async sendConfirmation(ctx: { workspaceId: string, customerId?: string, startsAt?: string | Date }) {
    if (!ctx.customerId) return;
    logger.info(`[Automation] Sending Booking Confirmation to Customer: ${ctx.customerId}`)
    await communicationEngine.dispatch({
      workspaceId: ctx.workspaceId,
      customerId: ctx.customerId,
      channel: "whatsapp",
      templateName: "appointment_confirmation",
      variables: { time: new Date(ctx.startsAt || Date.now()).toLocaleString() }
    }).catch(e => logger.error("Failed to dispatch confirmation", e))
  }
}

export const automationOrchestrator = new AutomationOrchestrator()
