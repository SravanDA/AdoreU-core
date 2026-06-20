import type { ScoredOpportunity, ActionCategory, OpportunityIcon } from "../types/action-engine.types"

interface EngineInputs {
  overdueCustomers: {
    id: string
    name: string
    isVip: boolean
    phone: string
    lifetimeValue: number
    lastVisitDaysAgo: number
    visitRhythm: string
  }[]
  openSlotsTomorrow: number
  expiringMemberships: {
    customerId: string
    customerName: string
    customerPhone: string
    daysUntilExpiry: number
    value: number
  }[]
  exhaustingPackages: {
    customerId: string
    customerName: string
    customerPhone: string
    sessionsLeft: number
    value: number
  }[]
  averageSlotValue: number
}

export const actionEngineService = {
  generateOpportunities(inputs: EngineInputs): ScoredOpportunity[] {
    const opps: ScoredOpportunity[] = []

    // 1. High-Value Retention: Overdue VIPs
    if (inputs.overdueCustomers.length > 0) {
      // Sort by LTV descending
      const sorted = [...inputs.overdueCustomers].sort((a, b) => b.lifetimeValue - a.lifetimeValue)
      const topOverdue = sorted[0]
      
      const isVip = topOverdue.isVip
      const urgency = topOverdue.lastVisitDaysAgo > 60 ? 90 : 60
      const totalLostValue = sorted.reduce((sum, c) => sum + (c.lifetimeValue * 0.1), 0)

      opps.push({
        id: "opp-overdue-vips",
        category: "revenue_recovery",
        icon: isVip ? "vip" : "recover",
        title: `Recover ${sorted.length} overdue clients`,
        description: `Including ${topOverdue.name} (LTV: ${fmtINR(topOverdue.lifetimeValue)}). Potential to recover ${fmtINR(totalLostValue)} annually.`,
        impactScore: isVip ? 95 : 75,
        urgencyScore: urgency,
        revenueScore: Math.min(100, (totalLostValue / 50000) * 100),
        confidenceScore: 80, // High confidence this works if actioned
        finalScore: 0,
        potentialValue: totalLostValue,
        details: {
          customer: isVip ? {
            id: topOverdue.id,
            name: topOverdue.name,
            isVip: topOverdue.isVip,
            ltv: Number(topOverdue.lifetimeValue || 0),
            lastVisitDaysAgo: topOverdue.lastVisitDaysAgo,
            visitRhythm: topOverdue.visitRhythm,
            phone: topOverdue.phone
          } : undefined,
          expectedValue: totalLostValue,
          recommendedAction: {
            type: "whatsapp",
            label: "WhatsApp Clients",
            phone: topOverdue.phone
          }
        }
      })
    }

    // 2. Capacity Recovery: Open Slots
    if (inputs.openSlotsTomorrow > 0) {
      const slotValue = inputs.averageSlotValue || 1500
      const totalCapacityValue = inputs.openSlotsTomorrow * slotValue
      
      opps.push({
        id: "opp-capacity-tomorrow",
        category: "capacity_recovery",
        icon: "fill",
        title: `Fill ${inputs.openSlotsTomorrow} open slots for tomorrow`,
        description: `Potential revenue recovery of ${fmtINR(totalCapacityValue)}`,
        impactScore: Math.min(100, inputs.openSlotsTomorrow * 15),
        urgencyScore: 95, // Tomorrow is very urgent
        revenueScore: Math.min(100, (totalCapacityValue / 20000) * 100),
        confidenceScore: 70,
        finalScore: 0,
        potentialValue: totalCapacityValue,
        details: {
          expectedValue: totalCapacityValue,
          recommendedAction: {
            type: "promote",
            label: "Run Quick Promotion",
          }
        }
      })
    }

    // 3. Customer Value: Expiring Memberships
    if (inputs.expiringMemberships.length > 0) {
      const totalExpiringValue = inputs.expiringMemberships.reduce((acc, m) => acc + m.value, 0)
      const topMem = inputs.expiringMemberships[0]
      
      opps.push({
        id: "opp-memberships",
        category: "customer_value",
        icon: "membership",
        title: `${inputs.expiringMemberships.length} memberships expiring soon`,
        description: `Secure ${fmtINR(totalExpiringValue)} in renewals`,
        impactScore: 80,
        urgencyScore: 90,
        revenueScore: Math.min(100, (totalExpiringValue / 15000) * 100),
        confidenceScore: 85,
        finalScore: 0,
        potentialValue: totalExpiringValue,
        details: {
          customer: {
            id: topMem.customerId,
            name: topMem.customerName,
            isVip: false, // Defaulting for now
            ltv: 0,
            lastVisitDaysAgo: null,
            phone: topMem.customerPhone
          },
          expectedValue: totalExpiringValue,
          recommendedAction: {
            type: "call",
            label: "Call to Renew",
            phone: topMem.customerPhone
          }
        }
      })
    }
    
    // 4. Customer Value: Exhausting Packages
    if (inputs.exhaustingPackages.length > 0) {
      const topPkg = inputs.exhaustingPackages[0]
      
      opps.push({
        id: "opp-packages",
        category: "customer_value",
        icon: "package",
        title: `${inputs.exhaustingPackages.length} packages near exhaustion`,
        description: `${topPkg.customerName} has ${topPkg.sessionsLeft} session(s) left`,
        impactScore: 75,
        urgencyScore: 70,
        revenueScore: 60,
        confidenceScore: 80,
        finalScore: 0,
        potentialValue: topPkg.value,
        details: {
          customer: {
            id: topPkg.customerId,
            name: topPkg.customerName,
            isVip: false,
            ltv: 0,
            lastVisitDaysAgo: null,
            phone: topPkg.customerPhone
          },
          expectedValue: topPkg.value,
          recommendedAction: {
            type: "whatsapp",
            label: "WhatsApp Client",
            phone: topPkg.customerPhone
          }
        }
      })
    }

    // Final Scoring: 40% Revenue, 30% Urgency, 20% Impact, 10% Confidence
    opps.forEach(o => {
      o.finalScore = Math.round(
        (o.revenueScore * 0.4) +
        (o.urgencyScore * 0.3) +
        (o.impactScore * 0.2) +
        (o.confidenceScore * 0.1)
      )
    })

    // Sort descending by final score
    opps.sort((a, b) => b.finalScore - a.finalScore)

    return opps
  }
}

function fmtINR(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`
}
