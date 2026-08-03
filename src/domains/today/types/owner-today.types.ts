// AdoreU — Today Domain: Complete Type System
// Owner: today domain
// Architecture: Frozen V4. Do not modify types without incrementing widget version numbers.
// PII Rule: Prepared messages, customer names, and phone numbers never leave the server
//           except as pre-formatted display strings. Payloads in TodayEvent use IDs only.

import type { DayPhase, ZoneError } from "./widget-registry.types"

export type { DayPhase, ZoneError }

// ─── Root Data Type ───────────────────────────────────────────────────────────

export interface OwnerTodayData {
  meta: TodayMeta
  pulse: PulseData | ZoneError
  mission: MissionData | ZoneError
  moments: MomentsData | ZoneError
  floor: FloorData | ZoneError
}

export interface TodayMeta {
  workspaceId: string
  branchId?: string
  computedAt: string           // ISO timestamp
  /** Increment when OwnerTodayData shape changes. Cached data with old version is busted. */
  schemaVersion: string        // e.g., "v4.0"
  /** Raw appointment count — never BI-classified. Shell derives display stage from this. */
  totalLifetimeAppointments: number
  /** Weeks since workspace.createdAt. Never BI-classified. */
  workspaceAgeWeeks: number
  dayPhase: DayPhase
  businessType: string
  /** All feature flags for this workspace — resolved once by orchestrator */
  featureFlags: Record<string, boolean>
}

// ─── Zone 1: Pulse ────────────────────────────────────────────────────────────

export interface PulseData {
  /** TODAY-computed operational health. Independent of BI. */
  status: OperationalStatus
  /** Only present when status !== 'healthy'. Plain English. No codes. */
  statusReason?: string
  /** Sum of today's finalized invoices. Grows throughout the day. */
  revenueEarned: number
  /**
   * Open appointment slots remaining × workspaceConfig.averageTicketValue.
   * Pure capacity math. Not a BI forecast.
   * Shrinks as slots pass or are filled.
   */
  capacityRemaining: number
  scheduleServed: number
  scheduleTotal: number
  /** The next available open slot from now. Null if no gaps today. */
  nextGap?: {
    /** Pre-formatted in workspace timezone: "2:00 PM" */
    time: string
    durationMinutes: number
  }
  /** Live upcoming appointments for Business Snapshot */
  upcoming: {
    id: string
    time: string
    service: string
    detail: string
  }[]
  trends?: {
    revenueChange: number
    appointmentsChange: number
  }
  hourlyPerformance?: {
    time: string
    revenue: number
    bookings: number
  }[]
}

export type OperationalStatus = "healthy" | "attention" | "at_risk"

// ─── Zone 2: Mission ──────────────────────────────────────────────────────────

export interface MissionData {
  /** E.g. "Good afternoon, Sravan" — time-aware, first-name only */
  greeting: string
  /** E.g. "14 served · 8 remaining · on track" — operational state only, no BI */
  dayArcNarrative: string
  /** Raw structured data for AI/voice/wearable consumers */
  dayArcData: DayArcData
  /** The single highest-priority action. Null when no actions exist. */
  oneThing: OneThingAction | null
  /** Shown when oneThing is null. Brief message. E.g. "All caught up." */
  brief: string | null
  /** Pending invoices not yet finalized. Used in Day Closing mode. */
  pendingCheckouts: PendingCheckout[]
  /** Summary of tomorrow's schedule. Shown in Day Closing mode. */
  tomorrowSummary?: TomorrowSummary
  /** Live rankings for Mission Zone tables */
  topServices: TopServiceRank[]
  topTeam: TopTeamRank[]
}

export interface TopServiceRank {
  name: string
  thisMonth: number
  lastMonth: number
}

export interface TopTeamRank {
  name: string
  thisMonth: string
  lastMonth: string
}

export interface DayArcData {
  served: number
  remaining: number
  phase: DayPhase
  operationalStatus: "on_track" | "running_behind" | "behind_schedule"
}

export interface PendingCheckout {
  invoiceId: string
  customerName: string
  amount: number
}

export interface TomorrowSummary {
  appointmentCount: number
  vipCount: number
}

// ─── One Thing ────────────────────────────────────────────────────────────────

export interface OneThingAction {
  /** Stable ID for snooze/dismiss tracking. Format: "{source}-{entityId}-{date}" */
  id: string
  /** E.g. "Call Priya Sharma — 53 days overdue" */
  headline: string
  /** E.g. "Her rhythm is every 28 days. Last visit was for hair colour with Emma." */
  context: string
  /** REQUIRED — never optional. Every action must have measurable impact. */
  impact: ActionImpact
  source: ActionSource
  urgencyLevel: UrgencyLevel
  primaryCta: ActionCta
  secondaryCta?: ActionCta
  /** REQUIRED — every action carries pre-assembled execution content */
  preparedExecution: PreparedExecution
  /** Whether this action can be snoozed. Critical operational issues cannot. */
  snoozeable: boolean
  /**
   * ISO timestamp. When this action expires and should animate out.
   * Only for time-bound actions (e.g., "Fill 2 PM gap" expires at 2 PM).
   */
  expiresAt?: string
}

export interface ActionImpact {
  /**
   * 12-month invoice sum for this customer. TODAY-owned proxy for customer value.
   * Never uses BI-computed LTV. Queried directly from Invoice table.
   */
  customerAnnualRevenue: number
  effortMinutes: number
  /** 0-100 */
  confidencePercent: number
  /** Plain English reason. E.g. "53 days overdue, usual rhythm 28 days" */
  whyNow: string
}

export type ActionSource =
  | "operational"   // Staff absence, double booking, system failure
  | "customer"      // Overdue relationship, expiring membership
  | "revenue"       // Open slots, cancellation fill opportunity
  | "relationship"  // Birthday, first visit, anniversary
  | "growth"        // Upsell opportunity

export type UrgencyLevel = "critical" | "high" | "medium"

export interface ActionCta {
  label: string
  type: ActionCtaType
  phone?: string
  customerId?: string
  appointmentId?: string
  invoiceId?: string
  /** Pre-built URL for navigation CTAs (book, checkout, tomorrow preview) */
  navigationUrl?: string
}

export type ActionCtaType =
  | "whatsapp"
  | "call"
  | "book"
  | "checkout"
  | "review"
  | "reassign"
  | "dismiss"

// ─── Prepared Execution ───────────────────────────────────────────────────────

export interface PreparedExecution {
  type: PreparedExecutionType

  whatsapp?: {
    phone: string
    /** Rendered from template with null-safe fallbacks. Ready to send. */
    message: string
    templateKey: string
  }

  call?: {
    phone: string
    talkingPoints: string[]
    contextNote: string
  }

  /**
   * Navigation-only booking. Today navigates to /appointments/new with params.
   * Never creates a booking inline — too complex for a Today action.
   */
  book_navigate?: {
    customerId: string
    serviceId?: string
    staffId?: string
    suggestedDate: string   // ISO date
    suggestedTime: string   // "14:00"
    reason: string
  }

  checkout_navigate?: {
    invoiceId: string
  }

  note?: {
    appointmentId: string
    noteType: "BIRTHDAY_NOTED" | "WELCOME_SENT" | "ANNIVERSARY_ACKNOWLEDGED" | "PREPARATION_CONFIRMED"
  }
}

export type PreparedExecutionType =
  | "whatsapp"
  | "call"
  | "book_navigate"
  | "checkout_navigate"
  | "note"

// ─── Action State Machine ─────────────────────────────────────────────────────

export type ActionState =
  | "visible"
  | "executing"       // User has opened prepared execution sheet
  | "retry"           // Execution failed, showing retry option
  | "dismiss_pending" // 5-second undo window after dismissal
  | "snoozed"         // Hidden until snoozedUntil
  | "completed"       // Done, animating out
  | "dismissed"       // Permanent for today
  | "expired"         // expiresAt passed, client-side detection

// ─── Action Execution Types ───────────────────────────────────────────────────

export type ActionExecutionType =
  | "whatsapp_initiated"    // wa.me link tapped
  | "whatsapp_sent"         // Owner confirmed "Yes, I sent it"
  | "call_initiated"        // Phone dialer opened
  | "call_completed"        // Owner confirmed call made
  | "booking_navigated"     // Navigated to /appointments/new
  | "checkout_navigated"    // Navigated to /invoices/{id}
  | "note_added"            // Note written to AppointmentNote

export type DismissReason =
  | "NOT_NOW"
  | "NOT_RELEVANT"
  | "ALREADY_HANDLED"
  | "WRONG_CUSTOMER"

// ─── Zone 3: Moments ──────────────────────────────────────────────────────────

export interface MomentsData {
  /** Special people today — VIPs, birthdays, first-timers, anniversaries */
  people: MomentPerson[]
  /**
   * High-value actions beyond The One Thing. Maximum 3.
   * When oneThing is completed, first action here rises into Mission zone.
   */
  actions: MomentAction[]
}

export interface MomentPerson {
  /** appointmentId — used as stable ID for micro-actions */
  id: string
  type: MomentPersonType
  personName: string
  /** Pre-formatted in workspace timezone: "2:00 PM" */
  time?: string
  /** E.g. "Preferences: quiet room, chamomile tea" */
  detail?: string
  staffNote?: string
  microAction?: MomentMicroAction
  /** Whether the micro-action has already been completed this session */
  isConfirmed?: boolean
}

export type MomentPersonType =
  | "vip"
  | "birthday"
  | "anniversary"
  | "first_timer"
  | "staff_note"

export interface MomentMicroAction {
  label: string
  serverActionType: MicroActionType
}

export type MicroActionType =
  | "confirm_prep"
  | "add_birthday_note"
  | "send_welcome"
  | "acknowledge_anniversary"

export interface MomentAction {
  id: string
  title: string
  /** REQUIRED */
  impact: ActionImpact
  cta: ActionCta
  /** REQUIRED */
  preparedExecution: PreparedExecution
  expiresAt?: string
}

// ─── Zone 4: Floor ────────────────────────────────────────────────────────────

export interface FloorData {
  inService: FloorAppointment[]
  waiting: FloorWaiting[]
  /** Maximum 4 upcoming appointments */
  nextUp: FloorAppointment[]
  staff: FloorStaffStatus[]
}

export interface FloorAppointment {
  id: string
  /** Pre-formatted: "11:00 AM" — workspace timezone, server-computed */
  time: string
  customerName: string
  customerInitials: string
  flags: CustomerFlag[]
  serviceName: string
  staffName: string
  location?: string
  // In-service only:
  /** Minutes elapsed since service_started_at (or scheduled start if not checked in) */
  elapsedMinutes?: number
  /** estimatedDurationMinutes from the appointment */
  totalMinutes?: number
  /** E.g. "Running 8 min over", "Finishes in ~12 min", "In service · 23 min" */
  statusNarrative?: string
}

export interface FloorWaiting {
  id: string
  customerName: string
  flags: CustomerFlag[]
  waitingMinutes: number
  assignedStaff: string
}

export interface FloorStaffStatus {
  name: string
  status: StaffAvailabilityStatus
  /** Pre-formatted: "10:45 AM" — workspace timezone, server-computed */
  backAt?: string
  currentCustomer?: string
}

export type CustomerFlag = "vip" | "birthday" | "first_timer"

export type StaffAvailabilityStatus =
  | "in_service"
  | "ready"
  | "break"
  | "off_duty"
  | "absent"

// ─── Intelligence Stage ───────────────────────────────────────────────────────
// NOT stored in workspace config (that was BI coupling).
// Derived by the shell from raw operational counters in meta.

export type IntelligenceStage =
  | "setup"         // < 5 lifetime appointments
  | "getting_going" // 5-25 appointments
  | "patterns"      // 25-100 appointments, < 4 weeks old
  | "intelligence"  // 100+ appointments, 4+ weeks old
  | "mature"        // 500+ appointments, 8+ weeks old

export function deriveIntelligenceStage(
  totalLifetimeAppointments: number,
  workspaceAgeWeeks: number
): IntelligenceStage {
  if (totalLifetimeAppointments < 5) return "setup"
  if (totalLifetimeAppointments < 25) return "getting_going"
  if (totalLifetimeAppointments < 100 || workspaceAgeWeeks < 4) return "patterns"
  if (totalLifetimeAppointments < 500 || workspaceAgeWeeks < 8) return "intelligence"
  return "mature"
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

export type ActionPriority =
  | 1  // CRITICAL OPERATIONAL
  | 2  // HIGH-VALUE CUSTOMER AT RISK
  | 3  // REVENUE RECOVERY
  | 4  // RELATIONSHIP MOMENTS
  | 5  // GROWTH OPPORTUNITIES

export const PRIORITY_MODIFIERS: Record<ActionPriority, number> = {
  1: 10,
  2: 5,
  3: 3,
  4: 2,
  5: 1,
}

// Score = (customerAnnualRevenue × priorityModifier × confidencePercent/100) / effortMinutes
export function computeActionScore(
  annualRevenue: number,
  priority: ActionPriority,
  confidencePercent: number,
  effortMinutes: number
): number {
  if (effortMinutes <= 0) return 0
  return (annualRevenue * PRIORITY_MODIFIERS[priority] * (confidencePercent / 100)) / effortMinutes
}

// ─── Events ───────────────────────────────────────────────────────────────────

export type TodayEventType =
  | "TODAY_LOADED"
  | "MISSION_ACTION_VIEWED"
  | "ACTION_INTENT_RECORDED"
  | "ACTION_COMPLETED"
  | "ACTION_FAILED"
  | "ACTION_SNOOZED"
  | "ACTION_DISMISSED"
  | "ACTION_UNDONE"
  | "ACTION_EXPIRED"
  | "CUSTOMER_CONTACTED"
  | "BOOKING_NAVIGATED_FROM_TODAY"
  | "MOMENT_PREPARED"
  | "DAY_CLOSED"

/** PII Rule: All event payloads use IDs only. Never names, phones, or message content. */
export interface TodayEventPayload {
  TODAY_LOADED: { dayPhase: DayPhase; intelligenceStage: IntelligenceStage; totalWidgets: number }
  MISSION_ACTION_VIEWED: { actionId: string; source: ActionSource; urgencyLevel: UrgencyLevel }
  ACTION_INTENT_RECORDED: { actionId: string; executionType: ActionExecutionType; customerId?: string }
  ACTION_COMPLETED: { actionId: string; executionType: ActionExecutionType; customerId?: string }
  ACTION_FAILED: { actionId: string; errorCode: string }
  ACTION_SNOOZED: { actionId: string; snoozeCount: number; snoozedUntil: string }
  ACTION_DISMISSED: { actionId: string; reason: DismissReason }
  ACTION_UNDONE: { actionId: string }
  ACTION_EXPIRED: { actionId: string }
  CUSTOMER_CONTACTED: { customerId: string; channel: "whatsapp" | "call" }
  BOOKING_NAVIGATED_FROM_TODAY: { actionId: string; customerId: string }
  MOMENT_PREPARED: { momentId: string; momentType: MomentPersonType }
  DAY_CLOSED: { revenueEarned: number; served: number; actionsCompleted: number }
}
