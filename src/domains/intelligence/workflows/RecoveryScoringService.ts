/**
 * Staff Recovery Center: Recovery Scoring Service
 * 
 * Calculates the exact Business Impact Score (0-100) for an affected appointment,
 * determining whether it is flagged as CRITICAL for recovery algorithms.
 */

export interface AffectedCustomer {
  id: string
  isVip: boolean
  loyaltyTier: "Standard" | "Silver" | "Gold"
  prePaidDeposit: number
  hasActiveJourneyPlan: boolean
  isFirstTimeClient: boolean
}

export interface AffectedAppointment {
  id: string
  customer: AffectedCustomer
  revenue: number
  complexityLevel: number // 1 to 4
}

export interface ScoredAppointment extends AffectedAppointment {
  impactScore: number
  isCritical: boolean
}

export class RecoveryScoringService {
  
  /**
   * Evaluates an array of affected appointments and returns them sorted
   * by their absolute business impact score.
   */
  static scoreAppointments(appointments: AffectedAppointment[]): ScoredAppointment[] {
    const scored = appointments.map(appt => {
      let score = 0

      // Customer Variables
      if (appt.customer.isVip) score += 40
      if (appt.customer.loyaltyTier === "Gold") score += 20
      if (appt.customer.hasActiveJourneyPlan) score += 30
      if (appt.customer.prePaidDeposit > 0) score += 15
      if (appt.customer.isFirstTimeClient) score += 10

      // Service Variables
      if (appt.revenue > 200) score += 20
      if (appt.complexityLevel === 4) score += 20

      // Cap at 100
      const finalScore = Math.min(score, 100)

      return {
        ...appt,
        impactScore: finalScore,
        isCritical: finalScore >= 80
      }
    })

    // Sort descending by score
    return scored.sort((a, b) => b.impactScore - a.impactScore)
  }
}
