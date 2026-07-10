// AdoreU — Simulation Engine
// Track B: Evaluates "What If" scenarios requested by the owner

import { LLMGatewayService } from "../agents/llm-gateway.service"
import { memoryReaderService } from "../core/memory-reader.service"
import { db } from "@/lib/db"
import type { IntelligenceContext, BusinessGoal } from "../types/pipeline.types"

export interface SimulationRequest {
  workspaceId: string
  hypothetical: string   // e.g., "Run a 20% discount flash campaign next Tuesday"
  context: IntelligenceContext
  goals: BusinessGoal[]
}

export interface SimulationResult {
  projectedRevenueDelta: number       // e.g., +₹12000
  projectedVisitorIncrease: number    // e.g., +8 appointments
  confidenceInterval: [number, number] // [low, high] in ₹
  riskFactors: string[]               // "May cannibalize full-price bookings"
  memoryInsights: string[]            // "Similar campaign in March had 65% conversion"
  recommendation: "proceed" | "modify" | "avoid"
  reasoning: string
}

export const simulationEngineService = {
  /**
   * Simulates the outcome of a hypothetical owner action.
   */
  async simulate(request: SimulationRequest): Promise<SimulationResult> {
    const { workspaceId, hypothetical, context, goals } = request

    // 1. Fetch relevant memories to ground the simulation
    const relevantMemories = await memoryReaderService.getRelevantMemories(workspaceId, context, [])
    
    // Convert memories to text for LLM grounding
    const memoryGrounding = relevantMemories.slice(0, 3).map(m => m.pattern).join(". ")

    // 2. Fetch current goal gaps
    const primaryGoal = goals.sort((a, b) => b.priority - a.priority)[0]
    let goalContext = "No active goals."
    if (primaryGoal) {
      goalContext = `Primary Goal: ${primaryGoal.metric}. Target: ${primaryGoal.target}. Current: ${primaryGoal.currentValue}.`
    }

    // 3. Ask LLM to project the outcome
    const prompt = {
      system: `You are the AdoreU Simulation Engine. 
You must project the business outcome of the user's hypothetical action.
Output ONLY a strict JSON object with this shape:
{
  "projectedRevenueDelta": number,
  "projectedVisitorIncrease": number,
  "confidenceInterval": [number, number],
  "riskFactors": ["string", "string"],
  "memoryInsights": ["string"],
  "recommendation": "proceed" | "modify" | "avoid",
  "reasoning": "string"
}`,
      user: `Hypothetical Action: "${hypothetical}"
Business Context: ${JSON.stringify(context.revenue)}
Goal Context: ${goalContext}
Historical Memory Context: ${memoryGrounding || "No past data available."}`,
      context: {
        temporal: context.temporal,
        profile: context.profile
      }
    }

    const responseText = await LLMGatewayService.generateCompletion(workspaceId, "simulation", prompt)
    
    try {
      const parsed = JSON.parse(responseText) as SimulationResult
      // Ensure we inject actual memory references if the LLM forgot
      if (relevantMemories.length > 0 && (!parsed.memoryInsights || parsed.memoryInsights.length === 0)) {
        parsed.memoryInsights = [relevantMemories[0].pattern]
      }
      return parsed
    } catch (e) {
      console.error("[Simulation Engine] Failed to parse LLM response", e)
      // Fallback response
      return {
        projectedRevenueDelta: 0,
        projectedVisitorIncrease: 0,
        confidenceInterval: [0, 0],
        riskFactors: ["Unable to accurately simulate this scenario."],
        memoryInsights: [],
        recommendation: "modify",
        reasoning: "Simulation failed to generate a confident projection."
      }
    }
  }
}
