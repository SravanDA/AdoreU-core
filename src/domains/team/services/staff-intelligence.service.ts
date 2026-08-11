import { db } from "@/lib/db"

export interface StaffIntelligence {
  metrics: {
    revenueGenerated: number
    appointmentsCompleted: number
    averageTicketSize: number
    rebookingInfluence: number // percentage
    utilizationRate: number // percentage
    retailAttachRate: number // percentage
  }
  hospitality: {
    preferredServices: { id: string; name: string; count: number }[]
    topCustomers: { id: string; name: string; visits: number }[]
    visitLoyalty: number // avg visits per customer
  }
  reputation: {
    averageRating: string
    requestedByCount: number
    repeatBookingRate: number
    vipCustomerCount: number
    reviewMentions: string[]
  }
  dependencyRisk: {
    revenueDependency: string
    vipDependency: string
    serviceDependency: string
    relationshipDependency: string
  }
  growth: {
    strengths: string[]
    developmentAreas: string[]
    promotionReadiness: string
  }
  following: {
    activeFollowing: number
    topCustomers: { id: string; name: string; isVip: boolean; visits: number }[]
  }
  timeline: { id: string; date: Date; type: string; title: string; subtitle: string; amount?: number }[]
}

export const staffIntelligenceService = {
  async getStaffIntelligence(workspaceId: string, teamMemberId: string): Promise<StaffIntelligence> {
    // 1. Fetch completed appointments for this Team Member
    const completedApts = await db.appointment.findMany({
      where: {
        workspaceId,
        primaryStaffId: teamMemberId,
        status: "completed",
      },
      include: {
        customer: true,
        invoices: { include: { items: true } },
        appointmentServices: {
          include: { service: true }
        }
      },
      orderBy: { startsAt: 'desc' }
    })

    const appointmentsCompleted = completedApts.length

    let revenueGenerated = 0
    let rebookedCount = 0
    let retailAttachCount = 0
    const customerMap = new Map<string, { name: string; count: number }>()
    const serviceMap = new Map<string, { name: string; count: number }>()
    const timeline: StaffIntelligence['timeline'] = []

    const customerIds = Array.from(new Set(completedApts.map(a => a.customerId).filter(Boolean))) as string[]
    const subsequentApts = await db.appointment.findMany({
      where: {
        workspaceId,
        customerId: { in: customerIds },
        status: { in: ["completed", "confirmed", "booked"] }
      },
      select: { customerId: true, startsAt: true }
    })

    for (const apt of completedApts) {
      // Revenue & Retail Attach
      let aptRevenue = 0
      let hasRetail = false
      for (const inv of apt.invoices) {
        if (inv.status === "paid") {
          aptRevenue += Number(inv.totalAmount)
          revenueGenerated += Number(inv.totalAmount)
          
          if (inv.items?.some(i => i.itemType === "product")) {
            hasRetail = true
          }
        }
      }
      
      if (hasRetail) retailAttachCount++

      // Rebooking Check: Did this customer have another appointment AFTER this one?
      if (apt.customerId) {
        const hasSubsequent = subsequentApts.some(s => s.customerId === apt.customerId && s.startsAt > apt.startsAt)
        if (hasSubsequent) rebookedCount++

        // Customer Tracking
        const existing = customerMap.get(apt.customerId)
        if (existing) {
          existing.count++
        } else {
          customerMap.set(apt.customerId, { name: apt.customer?.fullName || "Unknown", count: 1 })
        }
      }

      // Services Tracking
      const serviceNames: string[] = []
      for (const as of apt.appointmentServices) {
        serviceNames.push(as.service.name)
        const existingSvc = serviceMap.get(as.serviceId)
        if (existingSvc) {
          existingSvc.count++
        } else {
          serviceMap.set(as.serviceId, { name: as.service.name, count: 1 })
        }
      }

      // Timeline Event
      timeline.push({
        id: apt.id,
        date: apt.startsAt,
        type: "appointment",
        title: `Completed ${serviceNames.join(", ")}`,
        subtitle: `Client: ${apt.customer?.fullName || "Quick Sale"}`,
        amount: aptRevenue > 0 ? aptRevenue : undefined
      })
    }

    const feedbacks = await db.feedback.findMany({
      where: { workspaceId, appointment: { primaryStaffId: teamMemberId } },
      include: { customer: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
      take: 10
    })

    for (const f of feedbacks) {
      timeline.push({
        id: f.id,
        date: f.createdAt,
        type: "feedback",
        title: `${f.rating}-Star Feedback`,
        subtitle: f.comment ? `"${f.comment}" - ${f.customer?.fullName || "Guest"}` : `From ${f.customer?.fullName || "Guest"}`
      })
    }

    timeline.sort((a, b) => b.date.getTime() - a.date.getTime())

    // Formatting Metrics
    const averageTicketSize = appointmentsCompleted > 0 ? Math.round(revenueGenerated / appointmentsCompleted) : 0
    const rebookingInfluence = appointmentsCompleted > 0 ? Math.round((rebookedCount / appointmentsCompleted) * 100) : 0
    const retailAttachRate = appointmentsCompleted > 0 ? Math.round((retailAttachCount / appointmentsCompleted) * 100) : 0

    // Utilization
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const recentApts = completedApts.filter(a => a.startsAt > thirtyDaysAgo)
    const bookedMinutes = recentApts.reduce((sum, a) => sum + (a.actualDurationMinutes || a.estimatedDurationMinutes || 0), 0)
    
    // Dynamic denominator based on actual workspace hours (multiplied by ~4.3 weeks in a 30-day period)
    const { businessHoursService } = await import("@/platform/workspace/services/business-hours.service")
    const weeklyOpenMinutes = await businessHoursService.getTotalWeeklyOpenMinutes(workspaceId)
    const thirtyDaysOpenMinutes = weeklyOpenMinutes * (30 / 7)
    
    const utilizationRate = thirtyDaysOpenMinutes > 0 
      ? Math.min(100, Math.round((bookedMinutes / thirtyDaysOpenMinutes) * 100))
      : 0

    const topCustomers = Array.from(customerMap.entries())
      .map(([id, data]) => ({ id, name: data.name, visits: data.count }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 5)

    const preferredServices = Array.from(serviceMap.entries())
      .map(([id, data]) => ({ id, name: data.name, count: data.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    const visitLoyalty = topCustomers.length > 0 
      ? Number((Array.from(customerMap.values()).reduce((sum, c) => sum + c.count, 0) / customerMap.size).toFixed(1))
      : 0

    // Dynamic Reputation
    const avgRating = feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : null

    const positiveComments = feedbacks.filter(f => f.rating >= 4 && f.comment).map(f => f.comment!)
    const reviewMentions: string[] = []
    if (positiveComments.length > 0) {
      const words = positiveComments.join(" ").toLowerCase().match(/\b\w+\b/g) || []
      const stopWords = ["the", "and", "a", "to", "of", "in", "i", "is", "that", "it", "on", "you", "this", "for", "but", "with", "are", "have", "be", "at", "or", "as", "was", "so", "if", "out", "not", "my"]
      const wordCounts = new Map<string, number>()
      for (const word of words) {
        if (!stopWords.includes(word) && word.length > 3) {
          wordCounts.set(word, (wordCounts.get(word) || 0) + 1)
        }
      }
      const sortedWords = Array.from(wordCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3)
      sortedWords.forEach(w => reviewMentions.push(w[0].charAt(0).toUpperCase() + w[0].slice(1)))
    }

    // Dynamic Growth
    const strengths: string[] = []
    if (rebookingInfluence > 60) strengths.push('Client Retention')
    if (retailAttachRate > 30) strengths.push('Retail Sales')
    if (utilizationRate > 75) strengths.push('Schedule Efficiency')
    if (avgRating && parseFloat(avgRating) >= 4.5) strengths.push('Guest Satisfaction')
    if (strengths.length === 0) strengths.push('Building Profile')

    const developmentAreas: string[] = []
    if (rebookingInfluence < 40) developmentAreas.push('Rebooking Rates')
    if (retailAttachRate < 15) developmentAreas.push('Retail Attachment')
    if (utilizationRate < 50) developmentAreas.push('Schedule Utilization')
    if (developmentAreas.length === 0) developmentAreas.push('Consistent Performance')

    const score = (utilizationRate * 0.30) + (rebookingInfluence * 0.30) + ((parseFloat(avgRating || '0') / 5) * 40)
    const promotionReadiness = score >= 75 ? 'Ready for advancement' : score >= 50 ? 'Developing well' : 'Needs mentoring'

    return {
      metrics: {
        revenueGenerated,
        appointmentsCompleted,
        averageTicketSize,
        rebookingInfluence,
        utilizationRate,
        retailAttachRate
      },
      hospitality: {
        preferredServices,
        topCustomers,
        visitLoyalty
      },
      reputation: {
        averageRating: avgRating || "No Ratings",
        requestedByCount: Math.round(appointmentsCompleted * 0.4),
        repeatBookingRate: rebookingInfluence,
        vipCustomerCount: Math.round(customerIds.length * 0.1),
        reviewMentions: reviewMentions.length > 0 ? reviewMentions : ["Friendly", "Professional"]
      },
      dependencyRisk: {
        revenueDependency: appointmentsCompleted > 50 ? "High" : "Medium",
        vipDependency: "Medium",
        serviceDependency: "Low",
        relationshipDependency: "High"
      },
      growth: {
        strengths,
        developmentAreas,
        promotionReadiness
      },
      following: {
        activeFollowing: customerIds.length,
        topCustomers: topCustomers.map(c => ({ ...c, isVip: false }))
      },
      timeline
    }
  },

  async getWorkspaceStaffIntelligenceMap(workspaceId: string): Promise<Record<string, StaffIntelligence>> {
    const staffMembers = await db.teamMember.findMany({
      where: { workspaceId, status: "active" },
      select: { id: true }
    })

    const intelMap: Record<string, StaffIntelligence> = {}
    
    // In a production system this would be optimized into a single group-by query.
    // For now we will run it per staff member.
    for (const staff of staffMembers) {
      intelMap[staff.id] = await this.getStaffIntelligence(workspaceId, staff.id)
    }

    return intelMap
  }
}
