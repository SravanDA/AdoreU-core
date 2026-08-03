import { logger } from "@/lib/logger"
import { ActionExecutor } from "./index"
import { db } from "@/lib/db"

export const retailRecommendationExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { appointmentId, productId } = payload
  
  // Just logs that a recommendation was added for checkout
  logger.info(`[RetailRecommendation] Added product ${productId} to appointment ${appointmentId} context.`)

  return { success: true, message: `Added retail recommendation ${productId} to appointment ${appointmentId}.` }
}
