/**
 * Staff Recovery Center: Recovery Algorithm Service
 * 
 * Contains the logic for the 4 explicit Recovery Generation Strategies.
 */

import { ScoredAppointment } from "./RecoveryScoringService"

export type RecoveryStrategyType = "PLAN_A_VIP" | "PLAN_B_REVENUE" | "PLAN_C_BALANCE" | "PLAN_D_CAPACITY"

export interface RecoveryAction {
  appointmentId: string
  action: "REASSIGNED" | "CANCELLED"
  newStaffId?: string
  relationshipContinuity: "STRONG" | "WEAK" | "NONE"
  depositStatus: "TRANSFERRED" | "AT_RISK"
}

export interface SimulationPlan {
  strategy: RecoveryStrategyType
  title: string
  description: string
  actions: RecoveryAction[]
  metrics: {
    confidenceScore: number // 0-100
    relationshipRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
    retentionRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
    revenueRiskAmount: number
    appointmentsSaved: number
    appointmentsCancelled: number
  }
}

export class RecoveryAlgorithmService {
  
  /**
   * Generates all 4 Recovery Strategies simultaneously.
   */
  static generateRecoveryPlans(affected: ScoredAppointment[]): SimulationPlan[] {
    
    // MOCK: In a real system, we would query the available staff capacity grid here.
    // We will generate mocked plans based on the input data to satisfy the UI architecture.
    
    return [
      this.generatePlanAVIP(affected),
      this.generatePlanBRevenue(affected),
      this.generatePlanCBalance(affected),
      this.generatePlanDCapacity(affected)
    ]
  }

  private static generatePlanAVIP(affected: ScoredAppointment[]): SimulationPlan {
    // Logic: Aggressively reassign VIPs. Waitlist others if needed.
    const sorted = [...affected].sort((a, b) => (b.customer.isVip ? 1 : 0) - (a.customer.isVip ? 1 : 0))
    const actions: RecoveryAction[] = sorted.map((a, index) => ({
      appointmentId: a.id,
      action: a.customer.isVip ? "REASSIGNED" : "CANCELLED",
      newStaffId: a.customer.isVip ? "staff_vip_1" : undefined,
      relationshipContinuity: "STRONG",
      depositStatus: a.customer.prePaidDeposit > 0 ? "TRANSFERRED" : "AT_RISK"
    }))
    const cancelledCount = actions.filter(a => a.action === "CANCELLED").length
    return {
      strategy: "PLAN_A_VIP",
      title: "Membership A: VIP Protection",
      description: "Aggressively reassigns all VIP clients. Other clients are cancelled.",
      actions,
      metrics: {
        confidenceScore: 85,
        relationshipRisk: "LOW",
        retentionRisk: "MEDIUM",
        revenueRiskAmount: 150.00,
        appointmentsSaved: actions.length - cancelledCount,
        appointmentsCancelled: cancelledCount
      }
    }
  }

  private static generatePlanBRevenue(affected: ScoredAppointment[]): SimulationPlan {
    const sortedByRev = [...affected].sort((a, b) => b.revenue - a.revenue)
    const actions: RecoveryAction[] = sortedByRev.map((a, index) => ({
      appointmentId: a.id,
      action: index < Math.ceil(sortedByRev.length * 0.7) ? "REASSIGNED" : "CANCELLED",
      newStaffId: "staff_general_1",
      relationshipContinuity: "WEAK",
      depositStatus: a.customer.prePaidDeposit > 0 ? "TRANSFERRED" : "AT_RISK"
    }))

    const cancelledCount = actions.filter(a => a.action === "CANCELLED").length

    return {
      strategy: "PLAN_B_REVENUE",
      title: "Plan B: Revenue Preservation",
      description: "Protects the highest ticket services to minimize daily loss.",
      actions,
      metrics: {
        confidenceScore: 70,
        relationshipRisk: "HIGH",
        retentionRisk: "MEDIUM",
        revenueRiskAmount: 50.00,
        appointmentsSaved: actions.length - cancelledCount,
        appointmentsCancelled: cancelledCount
      }
    }
  }

  private static generatePlanCBalance(affected: ScoredAppointment[]): SimulationPlan {
    return {
      strategy: "PLAN_C_BALANCE",
      title: "Plan C: Operational Balance",
      description: "Distributes load evenly. Heavy waitlisting to prevent burnout.",
      actions: affected.map(a => ({
        appointmentId: a.id,
        action: "CANCELLED",
        relationshipContinuity: "NONE",
        depositStatus: "AT_RISK"
      })),
      metrics: {
        confidenceScore: 100, // Structurally safe, but bad for business
        relationshipRisk: "LOW",
        retentionRisk: "CRITICAL",
        revenueRiskAmount: affected.reduce((acc, curr) => acc + curr.revenue, 0),
        appointmentsSaved: 0,
        appointmentsCancelled: affected.length
      }
    }
  }

  private static generatePlanDCapacity(affected: ScoredAppointment[]): SimulationPlan {
    return {
      strategy: "PLAN_D_CAPACITY",
      title: "Plan D: Maximum Capacity",
      description: "Squeezes everyone into gaps. High risk of schedule running late.",
      actions: affected.map(a => ({
        appointmentId: a.id,
        action: "REASSIGNED",
        newStaffId: "staff_junior_1",
        relationshipContinuity: "NONE",
        depositStatus: "TRANSFERRED"
      })),
      metrics: {
        confidenceScore: 30, // Extremely risky operationally
        relationshipRisk: "HIGH",
        retentionRisk: "LOW",
        revenueRiskAmount: 0,
        appointmentsSaved: affected.length,
        appointmentsCancelled: 0
      }
    }
  }
}
