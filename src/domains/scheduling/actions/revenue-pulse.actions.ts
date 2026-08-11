"use server"

import { loadSession } from "@/lib/session"
import { gapAnalysisService } from "../services/gap-analysis.service"
import { isFeatureEnabled } from "@/lib/feature-flags"
import { db } from "@/lib/db"

export async function getRevenuePulseAction(date: Date) {
  try {
    const session = await loadSession()
    
    // Check if feature is enabled
    const isEnabled = await isFeatureEnabled(session.workspace.id, "revenue_pulse")
    if (!isEnabled) {
      return { success: false, data: null }
    }

    const data = await gapAnalysisService.getGapAnalysis(session.workspace.id, date)
    return { success: true, data }
  } catch (error: any) {
    console.error("GET REVENUE PULSE ERROR:", error)
    return { success: false, error: error.message }
  }
}

export async function getWeeklyAutopsyAction() {
  try {
    const session = await loadSession()
    
    // Check if feature is enabled
    const isEnabled = await isFeatureEnabled(session.workspace.id, "revenue_pulse")
    if (!isEnabled) {
      return { success: false, data: null }
    }

    const now = new Date()
    
    // Calculate total gap cost by iterating over the last 7 days for true aggregates
    let totalRevenueLost = 0
    let totalUtilization = 0
    let daysCount = 0

    for (let i = 0; i < 7; i++) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      const data = await gapAnalysisService.getGapAnalysis(session.workspace.id, d)
      totalRevenueLost += data.totalRevenueLost
      totalUtilization += data.utilizationPercent
      daysCount++
    }

    const todayData = await gapAnalysisService.getGapAnalysis(session.workspace.id, now)

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    // Aggregate real recovery efforts from the last 7 days
    const recoveryAggregation = await db.aIDecisionLog.aggregate({
      where: {
        workspaceId: session.workspace.id,
        actionType: { in: ['waitlist_fill', 'recovery'] },
        outcomeSuccess: true,
        createdAt: { gte: sevenDaysAgo }
      },
      _sum: {
        outcomeImpact: true
      }
    })

    const totalRecovered = Number(recoveryAggregation._sum.outcomeImpact || 0)

    const utilization = daysCount > 0 ? totalUtilization / daysCount : 0

    return { 
      success: true, 
      data: {
        totalGapCost: totalRevenueLost,
        recoverable: Math.round(totalRevenueLost * 0.62), // estimated theoretical recoverable
        autoRecovered: totalRecovered,
        utilization: Math.round(utilization),
        targetUtilization: 75,
        worstDay: null, // Requires full day-by-day analysis query
        bestDay: null,
        worstDayCost: 0
      } 
    }
  } catch (error: any) {
    console.error("GET WEEKLY AUTOPSY ERROR:", error)
    return { success: false, error: error.message }
  }
}
