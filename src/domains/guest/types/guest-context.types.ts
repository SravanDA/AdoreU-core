export interface GuestContextForAI {
  identity: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    since: Date;
    pronouns: string | null;
  };
  lifecycle: {
    state: string;
    maturity: string;
    healthScores: Record<string, number>;
    trend: string;
    riskLevel: string;
  };
  relationship: {
    ltv: number;
    totalVisits: number;
    lastVisit: Date | null;
    avgSpend: number;
    frequency: string;
    preferredStaff: any;
  };
  activeEngagements: {
    memberships: any[];
    packages: any[];
    journeys: any[];
    carePlans: any[];
  };
  criticalMemories: {
    allergies: any[];
    sensitivities: any[];
    preferences: any[];
  };
  financialPosition: {
    balance: number;
    debt: number;
    credit: number;
    membershipValue: number;
  };
  recentHistory: {
    last5Visits: any[];
    lastFeedback: any;
    lastCommunication: any;
  };
  activeSignals: {
    risks: any[];
    opportunities: any[];
    actionRequired: any[];
  };
  aiFields: {
    nextBestAction: string | null;
    recoveryStrategy: string | null;
    churnProbability: number | null;
    upsellReadiness: number | null;
  };
  metadata: {
    assembledAt: Date;
    staleAfter: number;
    version: number;
  };
}
