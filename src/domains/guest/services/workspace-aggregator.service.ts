import { GuestContextService } from "@/domains/guest/services/guest-context.service"

export interface CustomerDossier {
  identity: {
    id: string;
    fullName: string;
    phone: string;
    memberSince: Date;
    ltv: number;
    visits: number;
    isVip: boolean;
    preferredStaffName: string;
  };
  lifecycle: {
    state: string;
    trustScore: number;
    engagementScore: number;
    spendScore: number;
    retentionScore: number;
    journeyScore: number;
    memoryScore: number;
    strengthPercentage: number;
  };
  memories: {
    critical: { id: string; content: string; category: string }[];
    contextual: { id: string; content: string; category: string }[];
  };
  currentVisit: {
    id: string;
    status: 'booked' | 'checked_in' | 'in_service' | 'checkout';
    serviceName: string;
    time: string;
    staffName: string;
  } | null;
  journey: {
    name: string;
    currentSession: number;
    totalSessions: number;
    status: 'on_track' | 'stalled';
    sessions: { id: string; status: 'completed' | 'current' | 'upcoming'; date?: string }[];
  } | null;
  signals: {
    id: string;
    type: 'RISK' | 'OPPORTUNITY' | 'RECOVERY';
    title: string;
    why: string;
    impact: string;
    action: string;
  }[];
  wallet: {
    activeMemberships: number;
    packageSessionsRemaining: number;
    voucherBalance: number;
    outstandingDebt: number;
  };
  timeline: {
    id: string;
    type: 'appointment' | 'consultation' | 'memory' | 'payment' | 'exception';
    title: string;
    date: Date;
    description: string;
  }[];
}

export class WorkspaceAggregatorService {
  /**
   * Fetches the complete Customer Dossier in a single payload.
   */
  static async getCustomerDossier(workspaceId: string, customerId: string): Promise<CustomerDossier> {
    const aiContext = await GuestContextService.assemble(workspaceId, customerId);

    // Map AI context back to the UI-expected CustomerDossier structure
    return {
      identity: {
        id: aiContext.identity.id,
        fullName: aiContext.identity.name,
        phone: aiContext.identity.phone,
        memberSince: aiContext.identity.since,
        ltv: aiContext.relationship.ltv,
        visits: aiContext.relationship.totalVisits,
        isVip: aiContext.relationship.ltv > 100000, // Derived
        preferredStaffName: aiContext.relationship.preferredStaff?.fullName || "Any"
      },
      lifecycle: {
        state: aiContext.lifecycle.state,
        trustScore: aiContext.lifecycle.healthScores.trust,
        engagementScore: aiContext.lifecycle.healthScores.engagement,
        spendScore: aiContext.lifecycle.healthScores.spend,
        retentionScore: aiContext.lifecycle.healthScores.retention,
        journeyScore: aiContext.lifecycle.healthScores.journey,
        memoryScore: aiContext.lifecycle.healthScores.memory,
        strengthPercentage: Math.round(
          (Object.values(aiContext.lifecycle.healthScores) as number[]).reduce((a, b) => a + b, 0) / 6
        )
      },
      memories: {
        critical: aiContext.criticalMemories.allergies.concat(aiContext.criticalMemories.sensitivities).map((m: any) => ({
          id: m.id,
          content: m.content,
          category: m.category
        })),
        contextual: aiContext.criticalMemories.preferences.map((m: any) => ({
          id: m.id,
          content: m.content,
          category: m.category
        }))
      },
      currentVisit: null, // Would require realtime visit state hydration
      journey: aiContext.activeEngagements.journeys.length > 0 ? {
        name: aiContext.activeEngagements.journeys[0].name || "Journey",
        currentSession: aiContext.activeEngagements.journeys[0].steps.filter((s: any) => s.status === 'completed').length,
        totalSessions: aiContext.activeEngagements.journeys[0].steps.length,
        status: aiContext.activeEngagements.journeys[0].healthState === 'at_risk' ? 'stalled' : 'on_track',
        sessions: aiContext.activeEngagements.journeys[0].steps.map((s: any) => ({
          id: s.id,
          status: s.status === 'completed' ? 'completed' : (s.status === 'in_progress' ? 'current' : 'upcoming'),
          date: s.dueDate ? new Date(s.dueDate).toLocaleDateString() : undefined
        }))
      } : null,
      signals: aiContext.activeSignals.risks.concat(aiContext.activeSignals.opportunities).map((s: any) => ({
        id: s.id,
        type: s.signalType === 'risk' ? 'RISK' : 'OPPORTUNITY',
        title: s.title,
        why: s.description || '',
        impact: s.impactScore ? s.impactScore.toString() : '',
        action: s.suggestedAction || ''
      })),
      wallet: {
        activeMemberships: aiContext.activeEngagements.memberships.length,
        packageSessionsRemaining: aiContext.activeEngagements.packages.reduce((acc: number, p: any) => acc + (p.remainingSessions || 0), 0),
        voucherBalance: 0,
        outstandingDebt: aiContext.financialPosition.debt
      },
      timeline: aiContext.recentHistory.last5Visits.map((v: any) => ({
        id: v.id,
        type: 'appointment',
        title: "Visit",
        date: new Date(v.startsAt),
        description: `Completed with ${v.primaryStaff?.fullName || 'Staff'}`
      }))
    };
  }
}
