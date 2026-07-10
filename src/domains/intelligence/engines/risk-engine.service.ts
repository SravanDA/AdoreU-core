import { db } from "@/lib/db"
import { addDays, subDays } from "date-fns"
import type { BusinessRisk, RiskCategory, RiskSeverity } from "../types/business.types"

// AdoreU — Risk Engine Service
// Analyzes operational data to detect hidden vulnerabilities before they impact the business.

export class RiskEngine {
  
  /**
   * Evaluates all potential risks for the workspace and returns them sorted by composite score.
   */
  static async evaluateAll(workspaceId: string): Promise<BusinessRisk[]> {
    const risks: BusinessRisk[] = []
    
    // Evaluate Capacity Risks
    const capacityRisks = await this.evaluateCapacity(workspaceId)
    risks.push(...capacityRisks)
    
    // Evaluate Team Member Risks
    const staffRisks = await this.evaluateStaffBurnout(workspaceId)
    risks.push(...staffRisks)

    // TODO: Phase 3 - Inventory Risks (Requires complete inventory ledger schema)
    // TODO: Phase 3 - Customer At-Risk escalation (Already partially handled by Retention Engine)

    // Sort by composite score descending
    return risks.sort((a, b) => b.compositeScore - a.compositeScore)
  }

  // ─── Evaluators ────────────────────────────────────────────────────────────

  /**
   * Detects days in the next 7 days where capacity is dangerously constrained.
   */
  private static async evaluateCapacity(workspaceId: string): Promise<BusinessRisk[]> {
    const risks: BusinessRisk[] = []
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const nextWeek = addDays(today, 7)

    // Get all appointments for the next 7 days
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: today, lte: nextWeek },
        status: { in: ["booked", "confirmed", "checked_in"] }
      },
      select: {
        startsAt: true,
        endsAt: true,
        primaryStaffId: true
      }
    })

    // Group by day (YYYY-MM-DD)
    const dailyCounts = new Map<string, number>()
    appointments.forEach(appt => {
      const dateKey = appt.startsAt.toISOString().split("T")[0]
      dailyCounts.set(dateKey, (dailyCounts.get(dateKey) || 0) + 1)
    })

    // Get active staff count to determine baseline capacity
    const activeStaffCount = await db.teamMember.count({
      where: { workspaceId, status: "active", role: { in: ["professional", "owner"] } }
    })

    // If no staff, we can't calculate capacity
    if (activeStaffCount === 0) return risks

    // Rough heuristic: > 6 appointments per staff member per day is highly booked
    const WARNING_THRESHOLD = activeStaffCount * 6
    const CRITICAL_THRESHOLD = activeStaffCount * 8

    for (const [dateString, count] of Array.from(dailyCounts.entries())) {
      if (count >= WARNING_THRESHOLD) {
        const isCritical = count >= CRITICAL_THRESHOLD
        
        // Calculate composite (0-100)
        // Impact: High because we might turn away revenue
        // Time Sensitivity: Higher if the day is closer to today
        const daysAway = (new Date(dateString).getTime() - today.getTime()) / (1000 * 3600 * 24)
        const timeSensitivity = Math.max(10, 100 - (daysAway * 10))
        
        const compositeScore = isCritical 
          ? (80 * 0.4) + (timeSensitivity * 0.6) // Weighted heavily on time
          : (60 * 0.4) + (timeSensitivity * 0.6)

        risks.push({
          id: `capacity_risk_${dateString}`,
          category: "capacity",
          severity: isCritical ? "critical" : "high",
          title: `Capacity Warning for ${new Date(dateString).toLocaleDateString("en-US", { weekday: "long" })}`,
          description: `${count} appointments scheduled across ${activeStaffCount} staff members. You are operating at peak capacity.`,
          impact: isCritical ? 90 : 70,
          probability: 95,
          timeSensitivity,
          confidence: 90,
          compositeScore: Math.round(compositeScore),
          recommendation: "Block out buffer times or call in part-time staff to handle the overflow.",
          entityType: "date",
          entityId: dateString
        })
      }
    }

    return risks
  }

  /**
   * Detects Team Member members who have worked continuously at high utilization without breaks.
   */
  private static async evaluateStaffBurnout(workspaceId: string): Promise<BusinessRisk[]> {
    const risks: BusinessRisk[] = []
    
    const today = new Date()
    const twoWeeksAgo = subDays(today, 14)

    // Aggregate appointments over the last 14 days by staff
    const staffAppts = await db.appointment.groupBy({
      by: ['primaryStaffId'],
      where: {
        workspaceId,
        startsAt: { gte: twoWeeksAgo, lte: today },
        status: { in: ["completed", "checked_in"] }
      },
      _count: { id: true }
    })

    // Thresholds: > 60 appointments in 14 days (approx >4.2/day) is heavy utilization
    // > 80 is burnout territory
    const HEAVY_UTILIZATION = 60
    const BURNOUT_TERRITORY = 80

    for (const record of staffAppts) {
      if (record._count.id >= HEAVY_UTILIZATION && record.primaryStaffId) {
        const isBurnout = record._count.id >= BURNOUT_TERRITORY
        
        // Fetch staff details
        const staff = await db.teamMember.findUnique({
          where: { id: record.primaryStaffId },
          select: { fullName: true }
        })

        if (!staff) continue

        const compositeScore = isBurnout ? 85 : 65

        risks.push({
          id: `staff_burnout_${record.primaryStaffId}`,
          category: "staff",
          severity: isBurnout ? "high" : "medium",
          title: `Flight Risk: ${staff.fullName.split(" ")[0]} is heavily utilized`,
          description: `${staff.fullName.split(" ")[0]} has completed ${record._count.id} services in the last 14 days. Watch for burnout.`,
          impact: isBurnout ? 80 : 60,
          probability: 70,
          timeSensitivity: 50, // Not immediate today, but creeping
          confidence: 85,
          compositeScore,
          recommendation: `Check in with ${staff.fullName.split(" ")[0]} and ensure they have adequate breaks scheduled.`,
          entityType: "staff",
          entityId: record.primaryStaffId
        })
      }
    }

    return risks
  }

}
