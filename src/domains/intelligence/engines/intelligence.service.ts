// @ts-nocheck
import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"

import { revenueMetrics } from "@/domains/revenue/metrics/revenue.metrics"
import { appointmentMetrics } from "@/domains/scheduling/metrics/appointment.metrics"
import { intelligenceRepository } from "../repositories/intelligence.repository"
import type { OperatingSystemToday, AiInsight, HealthFactor } from "../types/manager-intelligence.types"
import { startOfDay, endOfDay, format } from "date-fns"
import { BusinessContextService } from "../scoring/business-context.service"

export const apexIntelligenceService = {
  async getManagerDashboard(workspaceId: string): Promise<OperatingSystemToday> {
    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)

    const [
      revenueData,
      appointmentData,
      todayInvoicesDetailed,
      opportunities,
      todayAppointmentsDetailed,
      healthContext,
      recentLogs
    ] = await Promise.all([
      revenueMetrics.getDashboardRevenueRollup(workspaceId),
      appointmentMetrics.getDashboardAppointmentRollup(workspaceId),
      db.invoice.findMany({
        where: { workspaceId, createdAt: { gte: todayStart, lte: todayEnd }, status: 'finalized' },
        include: { items: true }
      }),
      Promise.resolve([]), // actionEngineService.generateOpportunitiesForWorkspace(workspaceId)
      db.appointment.findMany({
        where: { workspaceId, startsAt: { gte: todayStart, lte: todayEnd } },
        include: { 
          customer: true, 
          appointmentServices: { include: { service: true, staff: { include: { staff: true } } } } 
        },
        orderBy: { startsAt: "asc" }
      }),
      BusinessContextService.assemble(workspaceId),
      db.auditLog.findMany({
        where: { workspaceId, performedAt: { gte: todayStart } },
        orderBy: { performedAt: 'desc' },
        take: 20
      })
    ])

    const { last30Revenue } = revenueData
    const { teamMembers, todayWorkingHour, last7DaysNoShows } = appointmentData

    // 1. Core Revenue & Pacing
    const avgDailyRevenue = last30Revenue / 30
    const todayRevenue = todayInvoicesDetailed.reduce((sum, inv) => sum + Number(inv.amountPaid || inv.totalAmount), 0)
    const dynamicTarget = avgDailyRevenue > 0 ? avgDailyRevenue : 10000
    const velocityScore = Math.min(100, Math.round((todayRevenue / dynamicTarget) * 100))
    const deficitAmount = dynamicTarget - todayRevenue
    
    // Average ticket
    const avgTicket = todayInvoicesDetailed.length > 0 ? todayRevenue / todayInvoicesDetailed.length : 1500
    const requiredAppointments = deficitAmount > 0 ? Math.ceil(deficitAmount / avgTicket) : 0

    let paceStatus: "Ahead" | "On Track" | "Behind" = "On Track"
    if (velocityScore > 105) paceStatus = "Ahead"
    else if (velocityScore < 95) paceStatus = "Behind"

    // 2. Capacity
    const staffCapacity = Math.max(teamMembers.length, 1)
    let shopOpenHour = 9
    let shopCloseHour = 18
    let totalMinutesToday = 8 * 60 * staffCapacity
    if (todayWorkingHour && !todayWorkingHour.isClosed) {
      const parseTime = (t: string) => { const [h, m] = t.split(":").map(Number); return h + (m || 0)/60 }
      shopOpenHour = Math.floor(parseTime(todayWorkingHour.opensAt))
      shopCloseHour = Math.ceil(parseTime(todayWorkingHour.closesAt))
      totalMinutesToday = Math.max(0, (shopCloseHour - shopOpenHour) * 60) * staffCapacity
    }
    const bookedMinutesToday = todayAppointmentsDetailed.reduce((s, a) => s + (a.estimatedDurationMinutes || 60), 0)
    const utilizationPct = totalMinutesToday > 0 ? Math.round((bookedMinutesToday / totalMinutesToday) * 100) : 0
    const emptySlotsValue = Math.max(0, Math.floor((totalMinutesToday - bookedMinutesToday) / 60)) * (avgTicket > 0 ? avgTicket : 1500)

    // 3. Forecast & Probability
    const remainingApptsValue = todayAppointmentsDetailed
      .filter(a => a.startsAt > new Date() && a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'no_show')
      .reduce((s, a) => s + (a.estimatedDurationMinutes > 0 ? a.estimatedDurationMinutes * (avgTicket/60) : avgTicket), 0)
    
    const expectedClosing = todayRevenue + remainingApptsValue + (dynamicTarget * 0.1) // expected walkins
    const bestCase = todayRevenue + remainingApptsValue + emptySlotsValue * 0.5 // if we fill half empty slots
    const worstCase = todayRevenue + remainingApptsValue * 0.7 // assuming 30% remaining no-show

    let probabilityToHit = 0
    if (expectedClosing >= dynamicTarget) probabilityToHit = 85
    else probabilityToHit = Math.max(10, Math.round((expectedClosing / dynamicTarget) * 100))

    // 4. Health Score (Explanatory)
    let healthScore = healthContext.health.score || 85
    const factors: HealthFactor[] = []
    
    if (utilizationPct < 50) {
      healthScore -= 15
      factors.push({ name: "Low Utilization", impact: -15, description: "Afternoon capacity is largely unsold." })
    } else {
      factors.push({ name: "Solid Capacity", impact: +5, description: "Staff utilization is healthy." })
    }

    if (paceStatus === "Behind") {
      healthScore -= 10
      factors.push({ name: "Revenue Pace", impact: -10, description: "Tracking behind the 30-day average." })
    } else if (paceStatus === "Ahead") {
      factors.push({ name: "Strong Revenue", impact: +10, description: "Exceeding historical pacing." })
    }

    if (last7DaysNoShows.length > 5) {
      healthScore -= 5
      factors.push({ name: "No-Show Risk", impact: -5, description: "Recent spike in missed appointments." })
    }

    const healthStatus = healthScore >= 80 ? "Healthy" : healthScore >= 60 ? "Warning" : "Critical"
    const primaryFactor = factors.sort((a,b) => Math.abs(b.impact) - Math.abs(a.impact))[0]?.name || "Stable Operations"

    // 5. AI Insight
    let aiInsight: AiInsight | null = null
    if (paceStatus === "Behind") {
      aiInsight = {
        meaning: `Revenue is behind pace because utilization is only ${utilizationPct}%.`,
        recommendation: `Recovering ${requiredAppointments} bookings before ${shopCloseHour > 12 ? shopCloseHour - 12 + 'PM' : shopCloseHour + 'AM'} would likely achieve today's target.`,
        estimatedRecovery: emptySlotsValue
      }
    } else {
      aiInsight = {
        meaning: `Operations are running smoothly with ${probabilityToHit}% probability of hitting the target.`,
        recommendation: `Focus on upselling products to the remaining scheduled clients.`,
        estimatedRecovery: remainingApptsValue * 0.2
      }
    }

    // 6. Missions (Strategy Game)
    const missions = opportunities.slice(0, 3).map(opp => ({
      id: opp.id,
      category: opp.category,
      problem: opp.title,
      impact: opp.description || "Potential revenue loss if ignored.",
      suggestedAction: opp.details?.recommendedAction?.label || "Take action",
      potentialRevenue: opp.potentialValue || 0,
      difficulty: opp.difficulty || "Medium",
      estimatedTimeMins: opp.estimatedTimeMins || 5,
      confidence: opp.confidenceScore || 70,
      expectedResult: opp.expectedResult || "Improvement in revenue.",
      actionType: opp.details?.recommendedAction?.type as any || "call",
      actionLabel: opp.details?.recommendedAction?.label || "Execute",
      targetId: opp.details?.customer?.id || null,
      targets: opp.details?.targets || undefined
    }))

    // 7. Timeline
    const timeline = []
    const currentHour = new Date().getHours()
    for (let h = shopOpenHour; h <= shopCloseHour; h++) {
      const apptsInHour = todayAppointmentsDetailed.filter(a => a.startsAt.getHours() === h)
      const bookedMins = apptsInHour.reduce((s, a) => s + (a.estimatedDurationMinutes || 60), 0)
      const maxMins = 60 * staffCapacity
      const util = maxMins > 0 ? (bookedMins / maxMins) * 100 : 0
      
      let status: "quiet" | "active" | "peak" | "overbooked" = "active"
      if (util < 30) status = "quiet"
      else if (util > 100) status = "overbooked"
      else if (util > 75) status = "peak"

      timeline.push({
        hourLabel: h === 12 ? "12PM" : h > 12 ? `${h - 12}PM` : `${h}AM`,
        isPast: h < currentHour,
        isCurrent: h === currentHour,
        utilizationPct: Math.min(100, Math.round(util)),
        status
      })
    }

    // 8. Live Feed
    const liveFeed: Array<{ id: string; time: string; event: string; type: "transaction" | "appointment" | "system"; value: number | null }> = []
    todayAppointmentsDetailed.filter(a => a.status === 'completed' || a.status === 'checked_in').forEach(a => {
      liveFeed.push({
        id: `appt_${a.id}`,
        time: a.updatedAt.toISOString(),
        event: `${a.customer?.fullName || 'Walk-in'} ${a.status === 'checked_in' ? 'checked in' : 'completed service'}`,
        type: 'appointment' as const,
        value: null
      })
    })
    todayInvoicesDetailed.forEach(inv => {
      liveFeed.push({
        id: `inv_${inv.id}`,
        time: inv.createdAt.toISOString(),
        event: `Checkout completed (${inv.items.length} items)`,
        type: 'transaction' as const,
        value: Number(inv.amountPaid || inv.totalAmount)
      })
    })
    liveFeed.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())

    // 9. Team Bandwidth
    const teamBandwidth = teamMembers.map(tm => {
      const appts = todayAppointmentsDetailed.filter(a => 
        a.appointmentServices.some(as => as.staff.some(s => s.staff.id === tm.id))
      )
      const booked = appts.reduce((s, a) => s + (a.estimatedDurationMinutes || 60), 0)
      const total = 8 * 60
      
      // Determine real status based on current time
      const currentAppt = appts.find(a => {
        const start = a.startsAt.getTime()
        const end = start + (a.estimatedDurationMinutes || 60) * 60000
        const now = Date.now()
        return now >= start && now <= end
      })
      
      let status: "Idle" | "Busy" | "Break" | "Late" | "Waiting" = "Idle"
      if (currentAppt) {
        if (currentAppt.status === 'booked' && Date.now() > currentAppt.startsAt.getTime() + 15*60000) {
          status = "Late"
        } else {
          status = "Busy"
        }
      } else if (appts.length > 0 && booked > 0) {
         // They have bookings but aren't in one right now
         status = "Idle"
      }

      return {
        staffId: tm.id,
        staffName: tm.id,
        avatarUrl: null, // To be wired to user profile if available
        status,
        currentService: currentAppt ? currentAppt.appointmentServices[0]?.service?.name || "Service" : null,
        utilizationPct: Math.round((booked / total) * 100),
        revenueGenerated: 0 // Cannot compute from invoice item right now
      }
    })

    // 10. Business Context & Recoverable Revenue
    const businessContext: Array<{ type: "risk" | "win" | "alert" | "opportunity", message: string }> = []
    
    const unconfirmed = todayAppointmentsDetailed.filter(a => a.status === "booked").length
    if (unconfirmed > 0) businessContext.push({ type: "risk", message: `${unconfirmed} unconfirmed appointments today.` })
    
    if (todayRevenue > dynamicTarget * 0.5 && currentHour < 14) {
      businessContext.push({ type: "win", message: "Morning revenue exceeded expectations." })
    }

    const recoverableRevenuePool = {
      totalValue: emptySlotsValue + (opportunities.reduce((s, o) => s + (o.potentialValue || 0), 0)),
      sources: [
        { name: "Empty Slots", value: emptySlotsValue, difficulty: "Hard" as const },
        { name: "AI Missions", value: opportunities.reduce((s, o) => s + (o.potentialValue || 0), 0), difficulty: "Medium" as const }
      ]
    }

    return {
      health: {
        score: Math.max(0, Math.min(100, healthScore)),
        status: healthStatus,
        primaryFactor,
        factors
      },
      revenueProgress: {
        current: todayRevenue,
        target: dynamicTarget,
        percentage: velocityScore,
        paceStatus,
        deficitAmount: Math.max(0, deficitAmount),
        requiredAppointments,
        requiredAvgTicket: avgTicket,
        probabilityToHit
      },
      forecast: {
        expectedClosing,
        worstCase,
        bestCase,
        confidence: 85,
        reason: "Based on historical completion rates and current booked volume."
      },
      aiInsight,
      missions,
      timeline,
      liveFeed: liveFeed.slice(0, 15).map(f => ({ ...f, time: format(new Date(f.time), "h:mm a") })),
      teamBandwidth,
      businessContext,
      recoverableRevenuePool
    }
  },

  async dismissSignal(workspaceId: string, signalId: string) {
    return intelligenceRepository.dismissSignal(workspaceId, signalId)
  },

  async actionOpportunity(workspaceId: string, opportunityId: string, userId?: string) {
    return intelligenceRepository.actionOpportunity(workspaceId, opportunityId, userId)
  },

  async getStylistTodayOverview(workspaceId: string, userId: string) {
    return { nextClient: null, todaySchedule: [], performance: { todayRevenue: 0, appointmentsCompleted: 0, tips: 0 } }
  }
}
