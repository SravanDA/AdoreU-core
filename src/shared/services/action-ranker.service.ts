// AdoreU — Shared Domain: Action Ranker Service
// Owner: shared
// Rule: Centralizes scoring logic. Ensures Today and Notifications rank actions identically.

import { computeActionScore, type ActionPriority } from "@/domains/today/types/owner-today.types"

export type ActionCandidate = {
  id: string
  priority: ActionPriority
  annualRevenue: number
  confidencePercent: number
  effortMinutes: number
  /** Internal business logic payload — stripped before sending to client */
  _payload?: any
}

export type RankedAction<T extends ActionCandidate> = T & {
  score: number
}

export const actionRankerService = {
  /**
   * Ranks an array of action candidates based on the universal scoring algorithm.
   * Modifiers: businessType (salon/spa) can optionally adjust weights.
   */
  rank<T extends ActionCandidate>(
    candidates: T[],
    businessType: string
  ): RankedAction<T>[] {
    if (candidates.length === 0) return []

    const ranked = candidates.map((candidate) => {
      // 1. Base Score
      let score = computeActionScore(
        candidate.annualRevenue,
        candidate.priority,
        candidate.confidencePercent,
        candidate.effortMinutes
      )

      // 2. Business Type Modifiers
      if (businessType === "salon" && candidate.priority === 2 /* HIGH-VALUE CUSTOMER */) {
        // Salons rely heavily on repeat rhythm. Boost relationship recovery.
        score *= 1.2
      } else if (businessType === "spa" && candidate.priority === 5 /* GROWTH */) {
        // Spas rely on high-ticket upsells. Boost growth ops.
        score *= 1.15
      } else if (businessType === "barbershop" && candidate.priority === 3 /* CAPACITY */) {
        // Barbershops rely on chair turnover. Boost gap filling.
        score *= 1.3
      }

      return {
        ...candidate,
        score,
      }
    })

    // 3. Sort: Highest score wins, with explicit tie-breakers to guarantee determinism
    return ranked.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (b.annualRevenue !== a.annualRevenue) return b.annualRevenue - a.annualRevenue
      if (b.confidencePercent !== a.confidencePercent) return b.confidencePercent - a.confidencePercent
      return a.id.localeCompare(b.id)
    })
  }
}
