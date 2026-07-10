import { ActionExecutor } from "./index"
import { communicationEngine } from "@/domains/communication/services/communication.service"

export const recoveryMessageExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { customerId, channel, medium, templateName } = payload
  
  const result = await communicationEngine.dispatch({
    workspaceId,
    customerId,
    channel: channel || medium || "whatsapp",
    templateName: templateName || "guest_recovery_standard",
    variables: { 
      context: "We miss you!"
    }
  })

  return { 
    success: true, 
    message: result.isIntent ? "Recovery message drafted." : "Recovery message sent.", 
    waUrl: result.waUrl,
    interactionId: result.interactionId,
    isIntent: result.isIntent
  }
}
