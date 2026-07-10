export interface AiInsight {
  meaning: string
  recommendation: string
  estimatedRecovery: number
}

export interface HealthFactor {
  name: string
  impact: number // Positive or negative
  description: string
}

export interface OsMission {
  id: string
  category: string
  problem: string
  impact: string
  suggestedAction: string
  potentialRevenue: number
  difficulty: "Easy" | "Medium" | "Hard"
  estimatedTimeMins: number
  confidence: number // 0-100
  expectedResult: string
  actionType: "call" | "promote" | "message" | "configure"
  actionLabel: string
  targetId: string | null
  targets?: any[]
}

export interface OperatingSystemToday {
  // 40% Business Answer
  health: {
    score: number // 0-100
    status: "Healthy" | "Warning" | "Critical"
    primaryFactor: string 
    factors: HealthFactor[] // EXPLAINS WHY
  }
  revenueProgress: {
    current: number
    target: number
    percentage: number
    paceStatus: "Ahead" | "On Track" | "Behind"
    deficitAmount: number
    requiredAppointments: number
    requiredAvgTicket: number
    probabilityToHit: number // 0-100
  }
  forecast: {
    expectedClosing: number
    worstCase: number
    bestCase: number
    confidence: number // 0-100
    reason: string
  }
  aiInsight: AiInsight | null

  // 20% Priorities (Missions)
  missions: OsMission[]

  // 20% Operations
  timeline: {
    hourLabel: string 
    isPast: boolean
    isCurrent: boolean
    utilizationPct: number 
    status: "quiet" | "active" | "peak" | "overbooked"
  }[]
  liveFeed: {
    id: string
    time: string
    event: string 
    type: "transaction" | "appointment" | "system"
    value: number | null
  }[]

  // 10% Team
  teamBandwidth: {
    staffId: string
    staffName: string
    avatarUrl: string | null
    status: "Idle" | "Busy" | "Break" | "Late" | "Waiting"
    currentService: string | null
    utilizationPct: number
    revenueGenerated: number
  }[]

  // 10% Context & Recovery
  businessContext: {
    type: "risk" | "win" | "alert" | "opportunity"
    message: string
  }[]
  recoverableRevenuePool: {
    totalValue: number
    sources: {
      name: string // "Empty Slots", "Expiring Memberships"
      value: number
      difficulty: "Easy" | "Medium" | "Hard"
    }[]
  }
}
