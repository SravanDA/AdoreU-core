import { ActionExecutor } from "./index"
import { communicationEngine } from "@/domains/communication/services/communication.service"

export const membershipRenewalExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { customerId, channel, templateName, expiryDate } = payload
  
  const result = await communicationEngine.dispatch({
    workspaceId,
    customerId,
    channel: channel || "whatsapp",
    templateName: templateName || "membership_renewal_warning",
    variables: { 
      expiryDate
    }
  })

  return { 
    success: true, 
    message: result.isIntent ? "Membership renewal reminder drafted." : "Membership renewal reminder sent.", 
    waUrl: result.waUrl,
    interactionId: result.interactionId,
    isIntent: result.isIntent
  }
}
