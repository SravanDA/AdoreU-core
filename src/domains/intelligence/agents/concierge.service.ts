import { LLMGatewayService } from "./llm-gateway.service"
import { db } from "@/lib/db"

export class AIConciergeService {
  /**
   * Handles messages from guests (e.g. via WhatsApp or Web Widget)
   */
  static async handleGuestMessage(workspaceId: string, customerId: string, message: string) {
    // 1. Fetch Guest Context
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        appointments: {
          where: { startsAt: { gte: new Date() } },
          orderBy: { startsAt: 'asc' },
          take: 1
        },
        ownedEntitlements: {
          where: { status: 'active' },
          include: { blueprint: true }
        }
      }
    })

    if (!customer) throw new Error("Customer not found")

    // 2. Assemble Prompt
    const prompt = {
      system: `You are AdoreU AI Concierge for a salon/spa. 
You are speaking to ${customer.fullName}.
Be polite, concise, and helpful. Do not make up information.
If they ask about appointments, use the context.
If they ask to book, inform them you can help them book.`,
      user: message,
      context: {
        nextAppointment: (customer as any).appointments[0] || null,
        activeMemberships: customer.ownedEntitlements.map(e => e.blueprint.name)
      }
    }

    // 3. Generate response via LLM Gateway
    const responseText = await LLMGatewayService.generateCompletion(workspaceId, "concierge_chat", prompt)

    // 4. Log interaction
    await db.interactionLog.create({
      data: {
        workspaceId,
        customerId,
        type: "message",
        direction: "inbound", // For the user's message
        content: message,
        loggedBy: "customer"
      }
    })

    await db.interactionLog.create({
      data: {
        workspaceId,
        customerId,
        type: "message",
        direction: "outbound", // For the AI's response
        content: responseText,
        loggedBy: "system" // AI Concierge
      }
    })

    return { response: responseText }
  }
}
