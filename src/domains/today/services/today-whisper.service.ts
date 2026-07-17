// AdoreU — Today Domain: Whisper Service
// Owner: today domain
// Rule: Surfaces 1-5 observations from the intelligence layer relevant to today. Read-only.

import { db } from "@/lib/db"
import { memoryReaderService } from "../../intelligence/core/memory-reader.service"
import type { IntelligenceContext } from "../../intelligence/types/pipeline.types"

export const todayWhisperService = {
  /**
   * Reads from BusinessMemory and Signal to generate pre-interpreted whispers.
   * Does NOT generate new AI insights — only surfaces existing ones.
   */
  async getWhispers(workspaceId: string): Promise<string[]> {
    const whispers: string[] = []
    const now = new Date()
    const dayOfWeek = now.getDay()
    const month = now.getMonth()
    
    // Simple season heuristic
    let season: "peak" | "normal" | "slow" = "normal"
    if (month === 10 || month === 11) season = "peak"
    if (month === 0 || month === 1) season = "slow"

    // Construct a minimal context just enough for memory relevance scoring
    const minimalContext = {
      workspaceId,
      temporal: {
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
        isHoliday: false,
        season,
        dayOfWeek,
        hourOfDay: now.getHours()
      }
    } as IntelligenceContext

    // 1. Fetch relevant memories (e.g. "Saturdays generate 2.3x weekday revenue")
    try {
      const memories = await memoryReaderService.getRelevantMemories(workspaceId, minimalContext, [])
      // Take the most relevant memory
      if (memories.length > 0) {
        whispers.push(`✦ ${memories[0].pattern}`)
      }
      if (memories.length > 1) {
        whispers.push(`✦ ${memories[1].pattern}`)
      }
    } catch (e) {
      console.error("Failed to load memories for whisper", e)
    }

    // 2. Fetch active signals (info/low severity only)
    try {
      const signals = await db.signal.findMany({
        where: {
          workspaceId,
          severity: "info",
          status: "active"
        },
        orderBy: { createdAt: "desc" },
        take: 3
      })

      for (const signal of signals) {
        // Use the signal description as it's typically human-readable
        if (signal.description) {
          whispers.push(`✦ ${signal.description}`)
        } else {
          whispers.push(`✦ ${signal.title}`)
        }
      }
    } catch (e) {
      console.error("Failed to load signals for whisper", e)
    }

    return whispers.slice(0, 5)
  }
}
