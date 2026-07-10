import { ActionExecutor } from "./index"
import { communicationEngine } from "@/domains/communication/services/communication.service"

export const birthdayCelebrationExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { customerId, channel, templateName } = payload
  
  const result = await communicationEngine.dispatch({
    workspaceId,
    customerId,
    channel: channel || "whatsapp",
    templateName: templateName || "birthday_celebration",
    variables: {}
  })

  return { 
    success: true, 
    message: result.isIntent ? "Birthday celebration message drafted." : "Birthday celebration message sent.", 
    waUrl: result.waUrl,
    interactionId: result.interactionId,
    isIntent: result.isIntent
  }
}
