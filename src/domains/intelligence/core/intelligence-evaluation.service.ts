import { logger } from "@/lib/logger"
import { healthScoringService } from "@/domains/guest/services/health-scoring.service"
import { db } from "@/lib/db"

export const IntelligenceEvaluationService = {
  /**
   * Evaluates customer health dynamically when a business event occurs.
   * This is triggered via BullMQ event handlers to prevent blocking UI threads.
   */
  async handleCustomerEvent(workspaceId: string, customerId: string) {
    try {
      logger.info(`[IntelligenceEvaluation] Evaluating customer ${customerId}`);
      // Evaluate and automatically persist the updated CustomerHealthScore
      await healthScoringService.evaluateCustomer(workspaceId, customerId);
    } catch (error) {
      console.error(`[IntelligenceEvaluation] Failed to evaluate customer ${customerId}:`, error);
      throw error; // Let BullMQ retry it
    }
  },

  /**
   * Evaluates all impacted entities when an invoice is finalized/paid.
   */
  async handleInvoicePaid(workspaceId: string, invoiceId: string) {
    try {
      const invoice = await db.invoice.findUnique({
        where: { id: invoiceId }
      });
      if (!invoice || !invoice.customerId) {
        return;
      }
      logger.info(`[IntelligenceEvaluation] Evaluating customer ${invoice.customerId} due to invoice ${invoiceId}`);
      await healthScoringService.evaluateCustomer(workspaceId, invoice.customerId);
    } catch (error) {
      console.error(`[IntelligenceEvaluation] Failed to handle invoice ${invoiceId}:`, error);
      throw error; // Let BullMQ retry it
    }
  }
}
