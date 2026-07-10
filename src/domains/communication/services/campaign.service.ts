import { db } from "@/lib/db"
import { communicationEngine, CommunicationChannel } from "./communication.service"
import { publishEvent, EventTypes } from "@/lib/events"

export interface CampaignConfig {
  workspaceId: string
  name: string
  audienceQuery: any // Simple prisma where clause for now
  templateName: string
  channel: CommunicationChannel
}

export class CampaignEngine {
  /**
   * Evaluates the audience and queues messages for dispatch
   */
  static async runCampaign(config: CampaignConfig) {
    const audience = await db.customer.findMany({
      where: {
        workspaceId: config.workspaceId,
        ...config.audienceQuery
      },
      select: { id: true, fullName: true }
    })

    const results = {
      total: audience.length,
      sent: 0,
      failed: 0
    }

    // In a real system we would queue these using BullMQ.
    // For MVP, we'll execute sequentially.
    for (const member of audience) {
      try {
        await communicationEngine.dispatch({
          workspaceId: config.workspaceId,
          customerId: member.id,
          channel: config.channel,
          templateName: config.templateName,
          variables: { campaignName: config.name } // pass campaign context
        })
        results.sent++
      } catch (err) {
        console.error(`Failed to send campaign message to ${member.id}`, err)
        results.failed++
      }
    }

    // Optionally emit event about campaign completion
    // await publishEvent({ ... })

    return results
  }
}
