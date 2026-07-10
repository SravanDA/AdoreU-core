/**
 * Staff Recovery Center: Communication Preview Service
 * 
 * Generates the Customer Choice SMS workflows to dispatch when a recovery plan is committed.
 */

import { RecoveryAction } from "./RecoveryAlgorithmService"

export interface CommunicationMessage {
  appointmentId: string
  recipientName: string
  messageBody: string
  requiresCustomerResponse: boolean
  channel: "SMS" | "EMAIL"
}

export class CommunicationPreviewService {

  /**
   * Generates the precise messaging matrix required to execute a simulated recovery plan.
   */
  static generatePreview(
    actions: RecoveryAction[], 
    originalStaffName: string, 
    newStaffNameMap: Record<string, string> // maps newStaffId -> Name
  ): CommunicationMessage[] {
    
    return actions.map(action => {
      
      if (action.action === "CANCELLED") {
        return {
          appointmentId: action.appointmentId,
          recipientName: "Customer", // Mocked
          messageBody: `AdoreU Update: Unfortunately, ${originalStaffName} is out sick today and we are unable to reassign your appointment without compromising the quality of your service. You have been placed on the priority cancel and we will contact you immediately to reschedule.`,
          requiresCustomerResponse: false,
          channel: "SMS"
        }
      }

      if (action.action === "REASSIGNED" && action.newStaffId) {
        const newName = newStaffNameMap[action.newStaffId] || "a specialist"
        const relationshipContext = action.relationshipContinuity === "STRONG" 
          ? `who you've seen before, ` 
          : ""

        return {
          appointmentId: action.appointmentId,
          recipientName: "Customer", // Mocked
          messageBody: `AdoreU Update: ${originalStaffName} is out sick today. We have protected your appointment by moving you to ${newName}, ${relationshipContext}to ensure your service is completed on time. Reply 'YES' to confirm, or 'WAITLIST' if you prefer to wait for ${originalStaffName} to return.`,
          requiresCustomerResponse: true,
          channel: "SMS"
        }
      }

      throw new Error("Invalid Recovery Action State")
    })
  }

}
