// AdoreU — Automation Orchestrator Service
// Source: APEX-05 Event-Driven Automation

import { logger } from "@/lib/logger"
import { publishEvent, EventTypes } from "@/lib/events"
import { communicationEngine } from "@/domains/communication/services/communication.service"

class AutomationOrchestrator {
  
  /**
   * Orchestrates the post-appointment workflows
   */
  async handleAppointmentCompleted(payload: any) {
    logger.info("[Automation] Appointment Completed. Evaluating Post-Visit Automations.", payload)
    
    // 1. Trigger Post-Visit Follow-Up Workflow
    await this.schedulePostVisitFollowUp(payload)
    
    // 2. Evaluate if a review should be requested
    if (this.shouldRequestReview(payload)) {
      await this.scheduleReviewRequest(payload)
    }
  }

  /**
   * Orchestrates the appointment booking workflows
   */
  async handleAppointmentBooked(payload: any) {
    logger.info("[Automation] Appointment Booked. Sending Confirmation.", payload)
    
    // Trigger immediate confirmation
    await this.sendConfirmation(payload)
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
  async handleGuestAtRisk(payload: any) {
    logger.info("[Automation] Guest At Risk Detected. Preparing AI Recovery Action.", payload)
    if (!payload.customerId) return;
    await communicationEngine.dispatch({
      workspaceId: payload.workspaceId,
      customerId: payload.customerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context: "It's been a while, we miss you!" }
    }).catch(e => logger.error("Failed to dispatch recovery", e))
  }

  // --- Internal Stub Methods ---

  private async schedulePostVisitFollowUp(payload: any) {
    if (!payload.customerId) return;
    logger.info(`[Automation] Scheduled Follow-Up for Appointment: ${payload.appointmentId}`)
    await communicationEngine.dispatch({
      workspaceId: payload.workspaceId,
      customerId: payload.customerId,
      channel: "whatsapp",
      templateName: "post_visit_thank_you",
      variables: {}
    }).catch(e => logger.error("Failed to dispatch follow up", e))
  }

  private shouldRequestReview(payload: any): boolean {
    return true // Simplified for prototype
  }

  private async scheduleReviewRequest(payload: any) {
    if (!payload.customerId) return;
    logger.info(`[Automation] Scheduled Review Request for Appointment: ${payload.appointmentId}`)
    await communicationEngine.dispatch({
      workspaceId: payload.workspaceId,
      customerId: payload.customerId,
      channel: "whatsapp",
      templateName: "review_request",
      variables: {}
    }).catch(e => logger.error("Failed to dispatch review request", e))
  }

  private async sendConfirmation(payload: any) {
    if (!payload.customerId) return;
    logger.info(`[Automation] Sending Booking Confirmation to Customer: ${payload.customerId}`)
    await communicationEngine.dispatch({
      workspaceId: payload.workspaceId,
      customerId: payload.customerId,
      channel: "whatsapp",
      templateName: "appointment_confirmation",
      variables: { time: new Date(payload.startsAt || Date.now()).toLocaleString() }
    }).catch(e => logger.error("Failed to dispatch confirmation", e))
  }
}

export const automationOrchestrator = new AutomationOrchestrator()
