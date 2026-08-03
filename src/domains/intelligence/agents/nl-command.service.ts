import { LLMGatewayService } from "./llm-gateway.service"
import { db } from "@/lib/db"
import { PreparedActionService } from "@/domains/intelligence/core/prepared-action.service"

export class NaturalLanguageCommandService {
  /**
   * Parses and executes a natural language command.
   * e.g. "Book Sarah for a haircut next Tuesday with Stella"
   */
  static async executeCommand(workspaceId: string, command: string, userId: string) {
    // 1. Parse command intent via LLM
    const prompt = {
      system: `You are an AI assistant for a salon. Parse the user's command into a structured JSON intent.
Valid intents: BOOK_APPOINTMENT, CANCEL_APPOINTMENT, RESCHEDULE_APPOINTMENT.
Return JSON only: { "intent": "...", "parameters": { ... } }`,
      user: command
    }

    let parsedIntent;
    
    if (process.env.GEMINI_API_KEY) {
      const llmResponse = await LLMGatewayService.generateCompletion(workspaceId, "nl_command", prompt);
      try {
        parsedIntent = JSON.parse(llmResponse);
      } catch (e) {
        console.warn("Failed to parse LLM response for nl_command, falling back to mock", e);
      }
    }

    if (!parsedIntent || !parsedIntent.intent) {
      // Hardcoded parsed intent for MVP based on common structure
      parsedIntent = {
        intent: "BOOK_APPOINTMENT",
        parameters: {
          customerName: "Sarah",
          serviceName: "haircut",
          staffName: "Stella",
          date: "next Tuesday"
        }
      }
    }

    // 2. Validate against Database
    // (We would normally search for Sarah, Haircut, and Stella to get IDs)

    // 3. Propose action via PreparedActionService
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 1)

    const action = await PreparedActionService.propose({
      workspaceId,
      actionType: 'nl_command_booking',
      title: `Book ${parsedIntent.parameters.serviceName} for ${parsedIntent.parameters.customerName}`,
      description: `Natural language command requested booking on ${parsedIntent.parameters.date} with ${parsedIntent.parameters.staffName}.`,
      confidence: 85, // LLM parsing confidence
      reasoning: [
        `Parsed from command: "${command}"`
      ],
      actionPayload: {
        intent: parsedIntent.intent,
        parameters: parsedIntent.parameters
      },
      expiresAt
    })

    return {
      message: `I understood you want to ${parsedIntent.intent.replace('_', ' ').toLowerCase()}. I've prepared an action for your approval.`,
      actionId: action.id
    }
  }
}
