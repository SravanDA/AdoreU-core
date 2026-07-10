import { db } from "@/lib/db"
import { PreparedActionService } from "@/domains/intelligence/core/prepared-action.service"
import { GuestContextService } from "@/domains/guest/services/guest-context.service"
import { publishEvent, EventTypes } from "@/lib/events"

export class RecoveryEngine {
  static async initiateRecovery(workspaceId: string, customerId: string, trigger: string) {
    // 1. Assess guest value and risk
    const context = await GuestContextService.assemble(workspaceId, customerId)
    
    // 2. Select strategy based on value + risk
    // Simple rule-based strategy for now
    let strategy = {
      channel: "whatsapp",
      template: "guest_recovery_standard",
      confidence: 75,
      reasoning: [
        `Guest triggered recovery due to: ${trigger}`,
        `Guest has visited ${context.relationship.totalVisits} times`,
      ]
    }

    if (context.lifecycle.state === 'churned' && context.relationship.ltv > 500) {
      strategy.confidence = 90
      strategy.reasoning.push(`High LTV ($${context.relationship.ltv}) churned guest needs immediate recovery`)
    }

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 3) // Expires in 3 days

    // 3. Create PreparedAction
    await PreparedActionService.propose({
      workspaceId,
      actionType: 'recovery_message',
      title: `Recover ${context.identity.name}`,
      description: `${context.identity.name} triggered recovery (${trigger}). Send ${strategy.channel} message.`,
      confidence: strategy.confidence,
      reasoning: strategy.reasoning,
      actionPayload: { customerId, channel: strategy.channel, templateName: strategy.template },
      expiresAt,
    })
    
    // 4. Emit event
    await publishEvent({
      type: EventTypes.RECOVERY_INITIATED,
      workspaceId,
      entityType: 'customer',
      entityId: customerId,
      payload: { trigger, strategy }
    })
  }
}
