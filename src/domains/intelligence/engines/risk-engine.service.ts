import { db } from "@/lib/db"
import { addDays, subDays } from "date-fns"
import type { BusinessRisk, RiskCategory, RiskSeverity } from "../types/business.types"

import { inventoryMetrics } from "@/domains/inventory/metrics/inventory.metrics"
import { retentionMetrics } from "@/domains/customers/metrics/retention.metrics"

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

    // Evaluate Inventory Risks
    const inventoryRisks = await this.evaluateInventoryRisks(workspaceId)
    risks.push(...inventoryRisks)

    // Evaluate Customer Retention Risks
    const retentionRisks = await this.evaluateRetentionRisks(workspaceId)
    risks.push(...retentionRisks)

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
      where: { workspaceId, status: "active", roleLegacy: { in: ["professional", "owner"] } }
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

  /**
   * Detects critical inventory levels that could disrupt services or retail sales.
   */
  private static async evaluateInventoryRisks(workspaceId: string): Promise<BusinessRisk[]> {
    const risks: BusinessRisk[] = []
    
    // Fetch items critically low or out of stock
    const inventoryItems = await db.inventoryItem.findMany({
      where: {
        workspaceId,
        currentStock: { lte: 5 } // Arbitrary threshold for low stock
      },
      include: { product: true }
    })

    let outOfStockCount = 0
    let lowStockCount = 0
    let totalImpact = 0

    for (const item of inventoryItems) {
      if (Number(item.currentStock) <= 0) {
        outOfStockCount++
        totalImpact += Number(item.product.price || 0) * 10 // Assuming 10 missed sales
      } else if (Number(item.currentStock) <= Number(item.minStock || 5)) {
        lowStockCount++
      }
    }

    if (outOfStockCount > 0) {
      risks.push({
        id: `inventory_risk_oos_${Date.now()}`,
        category: "inventory",
        severity: "critical",
        title: `${outOfStockCount} Products Out of Stock`,
        description: `You have ${outOfStockCount} items completely out of stock, potentially costing $${totalImpact.toFixed(2)} in lost sales.`,
        impact: 90,
        probability: 100,
        timeSensitivity: 95,
        confidence: 95,
        compositeScore: 92,
        recommendation: "Generate an emergency purchase order to restock critical items.",
        entityType: "inventory",
        entityId: "aggregate_oos"
      })
    }

    if (lowStockCount > 0) {
      risks.push({
        id: `inventory_risk_low_${Date.now()}`,
        category: "inventory",
        severity: "medium",
        title: `${lowStockCount} Products Running Low`,
        description: `You have ${lowStockCount} items nearing their low stock threshold.`,
        impact: 50,
        probability: 70,
        timeSensitivity: 60,
        confidence: 90,
        compositeScore: 65,
        recommendation: "Review low stock items and include them in the next planned supplier order.",
        entityType: "inventory",
        entityId: "aggregate_low"
      })
    }

    return risks
  }

  /**
   * Detects VIP customers who have unexpectedly dropped in visit frequency and are at risk of churning.
   */
  private static async evaluateRetentionRisks(workspaceId: string): Promise<BusinessRisk[]> {
    const risks: BusinessRisk[] = []
    
    // Get VIPs who haven't visited in the last 60 days
    const sixtyDaysAgo = subDays(new Date(), 60)
    
    const atRiskVips = await db.customer.findMany({
      where: {
        workspaceId,
        isVip: true,
        appointments: {
          none: { startsAt: { gte: sixtyDaysAgo } }
        }
      },
      select: {
        id: true,
        fullName: true,
        appointments: {
          take: 1,
          orderBy: { startsAt: 'desc' },
          select: { startsAt: true }
        }
      }
    })

    for (const vip of atRiskVips) {
      const lastVisit = vip.appointments[0]?.startsAt
      const daysSinceLastVisit = lastVisit ? Math.floor((Date.now() - lastVisit.getTime()) / (1000 * 3600 * 24)) : 'Unknown'
      
      risks.push({
        id: `retention_risk_${vip.id}`,
        category: "customer",
        severity: "high",
        title: `VIP Flight Risk: ${vip.fullName}`,
        description: `${vip.fullName} has not visited in ${daysSinceLastVisit} days. They are a high-value client at risk of churning.`,
        impact: 85,
        probability: 75, // The longer they are away, the higher the probability of churn
        timeSensitivity: 80,
        confidence: 85,
        compositeScore: 82,
        recommendation: "Send a personalized concierge message or offer a VIP comeback package.",
        entityType: "customer",
        entityId: vip.id
      })
    }

    return risks
  }

}
