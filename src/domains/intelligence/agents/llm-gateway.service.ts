import { AICostAccountingService } from "./cost-accounting.service"
import { maskPII } from "@/lib/utils/data-classification"
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY
})

export interface LLMPrompt {
  system: string
  user: string
  context?: any
}

export class LLMGatewayService {
  /**
   * Central gateway for all LLM calls.
   * Handles PII masking, cost tracking, and provider routing.
   */
  static async generateCompletion(workspaceId: string, feature: string, prompt: LLMPrompt): Promise<string> {
    const startTime = Date.now()

    // 1. Mask PII in context
    const safeContext = maskPII(prompt.context)

    // 2. Assemble prompt
    const fullPrompt = `${prompt.system}\n\nContext:\n${JSON.stringify(safeContext)}\n\nUser:\n${prompt.user}`

    // 3. Call LLM Provider
    let result = "{}"
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `${prompt.system}\n\nContext:\n${JSON.stringify(safeContext)}\n\nUser:\n${prompt.user}`,
        config: {
          temperature: 0.3,
          maxOutputTokens: 800,
          responseMimeType: "application/json"
        }
      })
      result = response.text || "{}"
      // With responseMimeType: 'application/json', Gemini returns raw JSON without backticks.
      // But just in case, we still clean it.
      if (result.trim().startsWith('```')) {
        result = result.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
      }
    } catch (e) {
      // Use console.warn instead of console.error so Next.js doesn't replay it as a critical browser error during SSR
      console.warn("LLM Gateway Warning (Graceful Fallback):", e)
      result = "{}"
    }
    
    const computeMs = Date.now() - startTime

    // 4. Track Costs (Estimated)
    await AICostAccountingService.recordCost({
      workspaceId,
      feature,
      computeMs,
      apiCost: 0.002
    })

    return result
  }
}
