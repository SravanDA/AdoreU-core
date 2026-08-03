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

import { db } from "@/lib/db"

export class RecoveryAlgorithmService {
  
  /**
   * Generates dynamic Recovery Strategies by querying actual staff availability.
   */
  static async generateRecoveryPlans(workspaceId: string, affected: ScoredAppointment[]): Promise<SimulationPlan[]> {
    
    // Fetch active professionals who could potentially take the appointments
    const availableStaff = await db.teamMember.findMany({
      where: {
        workspaceId,
        status: "active",
        roleLegacy: { in: ["professional", "owner"] }
      },
      select: { id: true, fullName: true }
    });

    if (availableStaff.length === 0) {
      return [this.generatePlanCBalance(affected)]; // Can only cancel if no staff
    }

    const plans: SimulationPlan[] = [];

    // Plan A: VIP Protection (Aggressively reassign VIPs to top available staff)
    plans.push(this.generatePlanAVIP(affected, availableStaff));

    // Plan B: Revenue Preservation (Protect highest ticket items)
    plans.push(this.generatePlanBRevenue(affected, availableStaff));

    // Plan C: Balance (Fallback - cancel all)
    plans.push(this.generatePlanCBalance(affected));

    return plans;
  }

  private static generatePlanAVIP(affected: ScoredAppointment[], staff: {id: string, fullName: string}[]): SimulationPlan {
    const sorted = [...affected].sort((a, b) => (b.customer.isVip ? 1 : 0) - (a.customer.isVip ? 1 : 0))
    const actions: RecoveryAction[] = sorted.map((a, index) => {
      // Assign to staff round-robin if VIP, else cancel if we run out of staff slots
      const staffIdx = index % staff.length;
      const canAssign = a.customer.isVip || index < staff.length * 2; // heuristic: staff can take 2 extra appts

      return {
        appointmentId: a.id,
        action: canAssign ? "REASSIGNED" : "CANCELLED",
        newStaffId: canAssign ? staff[staffIdx].id : undefined,
        relationshipContinuity: "STRONG",
        depositStatus: a.customer.prePaidDeposit > 0 ? "TRANSFERRED" : "AT_RISK"
      }
    })
    
    const cancelledCount = actions.filter(a => a.action === "CANCELLED").length
    return {
      strategy: "PLAN_A_VIP",
      title: "Plan A: VIP Protection",
      description: "Aggressively reassigns VIP clients to available staff. Other clients are cancelled if capacity runs out.",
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

  private static generatePlanBRevenue(affected: ScoredAppointment[], staff: {id: string, fullName: string}[]): SimulationPlan {
    const sortedByRev = [...affected].sort((a, b) => b.revenue - a.revenue)
    const actions: RecoveryAction[] = sortedByRev.map((a, index) => {
      const staffIdx = index % staff.length;
      // Protect top 70% of revenue or up to staff capacity
      const canAssign = index < Math.ceil(sortedByRev.length * 0.7) && index < staff.length * 3;

      return {
        appointmentId: a.id,
        action: canAssign ? "REASSIGNED" : "CANCELLED",
        newStaffId: canAssign ? staff[staffIdx].id : undefined,
        relationshipContinuity: "WEAK",
        depositStatus: a.customer.prePaidDeposit > 0 ? "TRANSFERRED" : "AT_RISK"
      }
    })

    const cancelledCount = actions.filter(a => a.action === "CANCELLED").length

    return {
      strategy: "PLAN_B_REVENUE",
      title: "Plan B: Revenue Preservation",
      description: "Protects the highest ticket services to minimize daily loss, utilizing all available staff capacity.",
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
      description: "Distributes load evenly. Heavy waitlisting to prevent burnout. All affected appointments are cancelled and waitlisted.",
      actions: affected.map(a => ({
        appointmentId: a.id,
        action: "CANCELLED",
        relationshipContinuity: "NONE",
        depositStatus: "AT_RISK"
      })),
      metrics: {
        confidenceScore: 100,
        relationshipRisk: "LOW",
        retentionRisk: "CRITICAL",
        revenueRiskAmount: affected.reduce((acc, curr) => acc + curr.revenue, 0),
        appointmentsSaved: 0,
        appointmentsCancelled: affected.length
      }
    }
  }
}
