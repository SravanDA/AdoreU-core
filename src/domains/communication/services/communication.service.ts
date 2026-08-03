import { db } from "@/lib/db"
import { templateService } from "./template.service"
import { publishEvent, EventTypes } from "@/lib/events"

export type CommunicationChannel = "whatsapp" | "sms" | "email" | "push"

export interface DispatchMessageInput {
  workspaceId: string
  customerId: string
  channel: CommunicationChannel
  templateName: string
  variables: Record<string, string>
}

export const communicationEngine = {
  /**
   * Central dispatch for all outbound communication.
   * In the Lite version, this logs the intent and creates an interaction record,
   * simulating integration with Twilio/MessageBird.
   */
  async dispatch(input: DispatchMessageInput) {
    const customer = await db.customer.findUnique({ where: { id: input.customerId } })
    if (!customer) throw new Error("Customer not found")

    // Define template categories
    const marketingTemplates = [
      "guest_recovery_standard", 
      "membership_renewal_warning", 
      "birthday_celebration", 
      "post_visit_thank_you", 
      "review_request"
    ]
    const transactionalTemplates = [
      "appointment_reminder", 
      "appointment_confirmation", 
      "appointment_cancelled"
    ]

    const isMarketing = marketingTemplates.includes(input.templateName)
    const isTransactional = transactionalTemplates.includes(input.templateName)

    if (isMarketing && !customer.marketingOptIn) {
      return { success: false, reason: "Customer has opted out of marketing communications.", aborted: true }
    }

    if (isTransactional && !customer.reminderOptIn) {
      return { success: false, reason: "Customer has opted out of transactional reminders.", aborted: true }
    }

    const variables = {
      ...input.variables,
      name: customer.fullName.split(' ')[0],
    }

    const template = await templateService.resolveTemplate(input.templateName, variables)
    
    let waUrl = ""
    let isIntent = false
    if (input.channel === 'whatsapp' && customer.phone) {
      isIntent = true // Default to manual intent
      waUrl = `https://wa.me/${customer.phone.replace(/\D/g,'')}?text=${encodeURIComponent(template.body)}`
      
      try {
        const { WhatsAppService } = await import("@/domains/integrations/providers/whatsapp.provider")
        const wa = new WhatsAppService(input.workspaceId)
        const components = Object.keys(variables).map(k => ({ type: "text", text: (variables as any)[k] }))
        await wa.sendTemplateMessage(customer.phone, input.templateName, "en_US", components)
        
        // If successful, we don't need manual confirmation
        isIntent = false
      } catch (err: any) {
        console.warn(`[CommunicationEngine] WhatsApp automatic delivery bypassed, falling back to manual intent: ${err.message}`)
      }
    }

    // Log the interaction for guest history
    const interaction = await db.interactionLog.create({
      data: {
        workspaceId: input.workspaceId,
        customerId: input.customerId,
        type: isIntent ? "intent" : "message",
        direction: "outbound",
        content: isIntent 
          ? `Drafted ${input.templateName} via ${input.channel}. Pending confirmation.` 
          : `Sent ${input.templateName} via ${input.channel}.`,
        loggedBy: "system"
      }
    })

    if (!isIntent) {
      // Emit event immediately if not an intent
      await publishEvent({
        type: EventTypes.COMMUNICATION_SENT,
        workspaceId: input.workspaceId,
        entityType: 'communication',
        entityId: interaction.id,
        payload: { channel: input.channel, templateName: input.templateName, customerId: input.customerId }
      })
    }

    return { success: true, timestamp: new Date(), waUrl, interactionId: interaction.id, isIntent }
  },

  /**
   * Confirms a pending communication intent (e.g. WhatsApp message was manually sent by user)
   */
  async confirmIntent(workspaceId: string, interactionId: string, confirmedBy: string) {
    const interaction = await db.interactionLog.findUnique({ where: { id: interactionId, workspaceId } })
    if (!interaction) throw new Error("Interaction not found")
    if (interaction.type !== "intent") throw new Error("Interaction is not a pending intent")

    // Update to confirmed message
    const updated = await db.interactionLog.update({
      where: { id: interactionId },
      data: {
        type: "message",
        content: (interaction.content || "").replace("Drafted", "Sent").replace(". Pending confirmation.", ""),
        loggedBy: confirmedBy,
      }
    })

    // Extract template name from content for event payload
    const safeContent = interaction.content || ""
    const templateMatch = safeContent.match(/Drafted (.*?) via/)
    const templateName = templateMatch ? templateMatch[1] : "unknown"
    const channelMatch = safeContent.match(/via (.*?)\./)
    const channel = channelMatch ? channelMatch[1] : "whatsapp"

    // Emit event now that it's confirmed
    await publishEvent({
      type: EventTypes.COMMUNICATION_SENT,
      workspaceId,
      entityType: 'communication',
      entityId: interaction.id,
      payload: { channel, templateName, customerId: interaction.customerId }
    })

    return { success: true, interaction: updated }
  },

  // Pre-defined Outreach Triggers

  async sendRecoveryMessage(workspaceId: string, customerId: string, context: string) {
    return this.dispatch({
      workspaceId,
      customerId,
      channel: "whatsapp",
      templateName: "guest_recovery_standard",
      variables: { context }
    })
  },

  async sendRenewalCampaign(workspaceId: string, customerId: string, expiryDate: string) {
    return this.dispatch({
      workspaceId,
      customerId,
      channel: "whatsapp",
      templateName: "membership_renewal_warning",
      variables: { expiryDate }
    })
  },

  async sendCelebrationOffer(workspaceId: string, customerId: string) {
    return this.dispatch({
      workspaceId,
      customerId,
      channel: "whatsapp",
      templateName: "birthday_celebration",
      variables: {}
    })
  }
}
