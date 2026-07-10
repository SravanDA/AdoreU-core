import { ActionExecutor } from "./index"
import { communicationEngine } from "@/domains/communication/services/communication.service"

export const rebookExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { customerId, serviceId, preferredStaffId, suggestedDate, channel, medium, templateName } = payload
  
  // Rebook executor MVP sends the reminder/offer message
  const result = await communicationEngine.dispatch({
    workspaceId,
    customerId,
    channel: channel || medium || "whatsapp",
    templateName: templateName || "appointment_reminder",
    variables: { 
      time: suggestedDate ? new Date(suggestedDate).toLocaleDateString() : "your next visit"
    }
  })

  return { 
    success: true, 
    message: result.isIntent ? "Rebooking reminder drafted." : "Rebooking reminder sent.", 
    waUrl: result.waUrl,
    interactionId: result.interactionId,
    isIntent: result.isIntent
  }
}
