// AdoreU — Memory Reader Service
// Track B: Reads long-term BusinessMemory to augment live context and decisions

import { db } from "@/lib/db"
import type { IntelligenceContext, BusinessDecision, BusinessSignal } from "../types/pipeline.types"

export type MemoryCategory = "seasonality" | "pricing" | "campaign" | "customer_behavior" | "staff" | "inventory" | "promotion" | "recovery" | "operational"

export interface RelevantMemory {
  category: MemoryCategory
  pattern: string
  confidence: number
  dataPoints: number
  lastConfirmed: Date
  relevanceScore: number
}

export const memoryReaderService = {
  /**
   * Fetches memories relevant to the current temporal and operational context.
   */
  async getRelevantMemories(
    workspaceId: string,
    context: IntelligenceContext,
    signals: BusinessSignal[]
  ): Promise<RelevantMemory[]> {
    const rawMemories = await db.businessMemory.findMany({
      where: { workspaceId }
    })

    const relevantMemories: RelevantMemory[] = []
    const currentDay = context.temporal.dayOfWeek
    const currentSeason = context.temporal.season
    
    // Very simplified relevance scoring for Phase 1
    for (const mem of rawMemories) {
      let score = 0
      
      // If it's a seasonal pattern and matches current season
      if (mem.category === "seasonality" && mem.pattern.includes(currentSeason)) {
        score += 50
      }
      
      // If it's operational and matches day of week
      if (mem.category === "operational" && mem.pattern.includes(currentDay.toString())) {
        score += 40
      }

      // If it matches active signals
      const matchesSignal = signals.some(s => mem.pattern.includes(s.domain))
      if (matchesSignal) {
        score += 60
      }

      if (score > 20) {
        relevantMemories.push({
          category: mem.category as MemoryCategory,
          pattern: mem.pattern,
          confidence: mem.confidence,
          dataPoints: mem.dataPoints,
          lastConfirmed: mem.lastConfirmed,
          relevanceScore: Math.min(100, score)
        })
      }
    }

    return relevantMemories.sort((a, b) => b.relevanceScore - a.relevanceScore)
  },

  /**
   * Injects memory confidence into a decision.
   */
  async augmentDecision(
    decision: BusinessDecision,
    memories: RelevantMemory[]
  ): Promise<BusinessDecision> {
    const matchingMemories = memories.filter(m => m.category === decision.category)
    
    if (matchingMemories.length === 0) return decision

    // Boost confidence based on relevant memory
    const topMemory = matchingMemories[0]
    const memoryBoost = (topMemory.confidence * topMemory.relevanceScore) / 100
    
    return {
      ...decision,
      confidence: Math.min(100, decision.confidence + memoryBoost)
    }
  }
}
