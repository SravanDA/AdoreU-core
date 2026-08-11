import type {
  Signal,
  SignalSeverity,
  SignalStatus,
  Opportunity,
  OpportunityPriority,
  OpportunityStatus,
} from "@prisma/client"

export type {
  Signal,
  SignalSeverity,
  SignalStatus,
  Opportunity,
  OpportunityPriority,
  OpportunityStatus,
}

export interface DailyBrief {
  summaryText: string
  appointmentsCount: number
  quicksalesCount: number
  opportunitiesCount: number
  signalsCount: number
}

export interface IntelligenceOverview {
  brief: DailyBrief
  priority: Opportunity | Signal | null
  priorityType: "opportunity" | "signal" | "none"
  opportunities: Opportunity[]
  signals: Signal[]
  hourlyPerformance?: Array<{ time: string, bookings: number, revenue?: number }>
}
