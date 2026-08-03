import { db } from "@/lib/db"
import { GuestContextForAI } from "@/domains/guest/types/guest-context.types"

export class GuestContextService {
  static async assemble(workspaceId: string, customerId: string): Promise<GuestContextForAI> {
    const [
      customer,
      lifecycle,
      memories,
      activeVisit,
      journeys,
      entitlements,
      signals,
      recentAppointments,
      debtLedger
    ] = await Promise.all([
      db.customer.findUnique({ where: { id: customerId }, include: { preferredStaff: true } }),
      db.customerLifecycle.findUnique({ where: { customerId } }),
      db.relationshipMemory.findMany({ where: { workspaceId, customerId, isActive: true }, orderBy: { importance: 'desc' } }),
      db.visit.findFirst({ where: { workspaceId, customerId, visitDate: { gte: new Date(new Date().setHours(0,0,0,0)) } } }),
      db.customerJourney.findMany({ where: { workspaceId, customerId, status: 'active' }, include: { steps: true } }),
      db.customerEntitlement.findMany({
        where: { workspaceId, ownerId: customerId, status: { in: ['active'] } },
        include: { blueprint: true }
      }),
      db.customerSignal.findMany({ where: { workspaceId, customerId, resolvedAt: null } }),
      db.appointment.findMany({ 
        where: { workspaceId, customerId, status: 'completed' }, 
        orderBy: { startsAt: 'desc' }, 
        take: 5,
        include: { primaryStaff: true, appointmentServices: { include: { service: true } } }
      }),
      db.customerDebtLedger.findFirst({ where: { customerId } })
    ])

    if (!customer) {
      throw new Error(`Customer ${customerId} not found`)
    }

    return {
      identity: {
        id: customer.id,
        name: customer.fullName,
        phone: customer.phone || '',
        email: customer.email,
        since: customer.createdAt,
        pronouns: customer.pronouns
      },
      lifecycle: {
        state: lifecycle?.currentState || 'new',
        maturity: lifecycle?.maturityLayer || 'low',
        healthScores: {
          trust: lifecycle?.trustHealth || 0,
          engagement: lifecycle?.engagementHealth || 0,
          spend: lifecycle?.revenueHealth || 0,
          retention: lifecycle?.relationshipHealth || 0,
          journey: lifecycle?.journeyHealth || 0,
          memory: 0
        },
        trend: lifecycle?.healthTrend || 'stable',
        riskLevel: 'low'
      },
      relationship: {
        ltv: Number(customer.lifetimeValue || 0),
        totalVisits: customer.totalVisits || 0,
        lastVisit: customer.lastVisitDate,
        avgSpend: customer.totalVisits ? Number(customer.lifetimeValue) / customer.totalVisits : 0,
        frequency: 'unknown',
        preferredStaff: customer.preferredStaff
      },
      activeEngagements: {
        memberships: entitlements.filter((e: any) => e.blueprint?.type === 'membership'),
        packages: entitlements.filter((e: any) => e.blueprint?.type === 'package'),
        journeys,
        carePlans: [] // Placeholder
      },
      criticalMemories: {
        allergies: memories.filter((m: any) => m.category === 'sensitivity' && m.content.toLowerCase().includes('allerg')),
        sensitivities: memories.filter((m: any) => m.category === 'sensitivity' && !m.content.toLowerCase().includes('allerg')),
        preferences: memories.filter((m: any) => m.category === 'preference')
      },
      financialPosition: {
        balance: 0, // Placeholder
        debt: Number(debtLedger?.amount || 0),
        credit: 0, // Placeholder
        membershipValue: 0 // Placeholder
      },
      recentHistory: {
        last5Visits: recentAppointments,
        lastFeedback: null,
        lastCommunication: null
      },
      activeSignals: {
        risks: signals.filter((s: any) => s.signalType === 'risk'),
        opportunities: signals.filter((s: any) => s.signalType === 'opportunity'),
        actionRequired: signals.filter((s: any) => s.signalType === 'action_required')
      },
      aiFields: {
        nextBestAction: null,
        recoveryStrategy: null,
        churnProbability: null,
        upsellReadiness: null
      },
      metadata: {
        assembledAt: new Date(),
        staleAfter: 5 * 60 * 1000, // 5 mins
        version: 1
      }
    }
  }
}
