import { eventBus } from "../../events"
import { aiService } from "@/domains/intelligence/engines/ai.service"
import { db } from "@/lib/db"
import { logger } from "@/lib/logger"

export function registerAiListeners() {
  // Listen for when an appointment is completed to trigger AI updates
  eventBus.on("appointment.completed", async (event: any) => {
    try {
      const customerId = event.payload.customerId
      if (!customerId) return

      // Run AI generation asynchronously
      const [summary, nextAction] = await Promise.all([
        aiService.generateRelationshipSummary(customerId),
        aiService.generateNextBestAction(customerId)
      ])

      // Update the customer record with the new AI insights
      await db.customer.update({
        where: { id: customerId },
        data: {
          aiRelationshipSummary: summary,
          aiNextBestAction: nextAction
        }
      })

      logger.info(`[AI Worker] Successfully updated AI profile for customer ${customerId}`)
    } catch (e) {
      logger.error("[AI Worker] Failed to update AI profile", { error: e })
    }
  })
}
