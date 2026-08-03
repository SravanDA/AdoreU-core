// AdoreU — Event Bus Foundation
// Source: Engineering Constitution — Event Constitution
// Rule: Events are first-class citizens. Every meaningful business action emits an event.

import { db } from "./db"

import { eventQueue } from "./queue/event-queue"

export type EventHandler<T = unknown> = (payload: T) => void | Promise<void>

interface EventBus {
  emit: <T>(eventType: string, payload: T) => Promise<void>
  on: <T>(eventType: string, handler: EventHandler<T>) => void
  off: (eventType: string, handler: EventHandler) => void
  getHandlers: (eventType: string) => Set<EventHandler> | undefined
}

// Persistent event dispatcher backed by BullMQ/Redis
const handlers = new Map<string, Set<EventHandler>>()

export const eventBus: EventBus = {
  async emit<T>(eventType: string, payload: T) {
    // 1. Dispatch to in-memory handlers synchronously
    const eventHandlers = handlers.get(eventType)
    if (eventHandlers) {
      for (const handler of eventHandlers) {
        try {
          await handler(payload)
        } catch (err) {
          console.error(`[EventBus] Handler error for ${eventType}:`, err)
        }
      }
    }
    // 2. Enqueue job to Redis for background/worker processing
    try {
      await eventQueue.add(eventType, payload)
    } catch {
      // Redis may be unavailable in tests or dev — that's fine, in-memory dispatch already happened
    }
  },

  on<T>(eventType: string, handler: EventHandler<T>) {
    if (!handlers.has(eventType)) {
      handlers.set(eventType, new Set())
    }
    handlers.get(eventType)!.add(handler as EventHandler)
  },

  off(eventType: string, handler: EventHandler) {
    const eventHandlers = handlers.get(eventType)
    if (eventHandlers) {
      eventHandlers.delete(handler)
      if (eventHandlers.size === 0) {
        handlers.delete(eventType)
      }
    }
  },

  getHandlers(eventType: string) {
    return handlers.get(eventType)
  },
}

// ============================================================
// Domain Event Types — will grow as domains are built
// ============================================================

export interface BaseDomainEvent {
  type: string
  workspaceId: string
  entityType: string
  entityId: string
  timestamp: Date
  performedBy?: string
  payload: Record<string, unknown>
}

import { EventSchemaMap } from "./events/schemas"

export async function publishEvent(event: Omit<BaseDomainEvent, "timestamp">) {
  const timestamp = new Date()
  const fullEvent: BaseDomainEvent = { ...event, timestamp }
  
  // Validate payload against schema if one exists, otherwise warn
  const schema = EventSchemaMap[fullEvent.type as keyof typeof EventSchemaMap]
  if (schema) {
    const result = schema.safeParse(fullEvent.payload)
    if (!result.success) {
      console.warn(`[EventBus] Payload validation failed for ${fullEvent.type}:`, result.error.format())
    }
  } else {
    console.warn(`[EventBus] No schema defined for event type: ${fullEvent.type}`)
  }
  
  // Persist to database first (source of truth)
  try {
    await db.domainEvent.create({
      data: {
        type: fullEvent.type,
        workspaceId: fullEvent.workspaceId,
        entityType: fullEvent.entityType,
        entityId: fullEvent.entityId,
        actorId: fullEvent.performedBy || null,
        actorType: fullEvent.performedBy ? 'user' : 'system',
        payload: fullEvent.payload as any,
        occurredAt: timestamp,
      }
    })
  } catch (err) {
    console.error(`[EventBus] Failed to persist event ${fullEvent.type}:`, err)
  }

  // Emit to in-memory handlers + background queue
  await eventBus.emit(fullEvent.type, fullEvent)
}

// All domain events — every meaningful business action emits one
export const EventTypes = {
  // Workspace
  WORKSPACE_CREATED: "workspace.created",
  WORKSPACE_UPDATED: "workspace.updated",

  // User
  USER_SIGNED_UP: "user.signed_up",
  USER_LOGGED_IN: "user.logged_in",

  // Customer
  CUSTOMER_CREATED: "customer.created",
  CUSTOMER_UPDATED: "customer.updated",
  CUSTOMER_PROFILE_UPDATED: "customer.profile_updated",
  CUSTOMER_PREFERENCES_CHANGED: "customer.preferences_changed",
  CUSTOMER_ARCHIVED: "customer.archived",
  CUSTOMER_HEALTH_CHANGED: "customer.health_changed",
  CUSTOMER_VIP_STATUS_CHANGED: "customer.vip_status_changed",
  CUSTOMER_CHECKED_IN: "customer.checked_in",

  // Relationship
  MEMORY_CREATED: "memory.created",
  FEEDBACK_RECEIVED: "feedback.received",
  FEEDBACK_RESOLVED: "feedback.resolved",
  FEEDBACK_SUBMITTED: "feedback.submitted",

  // Journey
  JOURNEY_STARTED: "journey.started",
  JOURNEY_PAUSED: "journey.paused",
  JOURNEY_RESUMED: "journey.resumed",
  JOURNEY_COMPLETED: "journey.completed",

  // Service
  SERVICE_CREATED: "service.created",
  SERVICE_UPDATED: "service.updated",
  SERVICE_DEACTIVATED: "service.deactivated",

  // Team
  TEAM_MEMBER_CREATED: "team_member.created",
  TEAM_MEMBER_UPDATED: "team_member.updated",
  TEAM_MEMBER_STATUS_CHANGED: "team_member.status_changed",
  STAFF_INVITED: "team_member.invited",
  INVITATION_ACCEPTED: "team_member.invitation_accepted",
  INVITATION_REVOKED: "team_member.invitation_revoked",
  TEAM_MEMBER_DEACTIVATED: "team_member.deactivated",
  TEAM_MEMBER_REACTIVATED: "team_member.reactivated",
  TEAM_MEMBER_ROLE_CHANGED: "team_member.role_changed",

  // Role & Access
  ROLE_CREATED: "role.created",
  ROLE_UPDATED: "role.updated",

  // Security & Auth
  PIN_SETUP_COMPLETED: "auth.pin_setup_completed",
  PIN_RESET_REQUESTED: "auth.pin_reset_requested",
  SECURITY_LOCKOUT_TRIGGERED: "auth.security_lockout_triggered",
  SESSION_REVOKED: "auth.session_revoked",

  // Approvals
  APPROVAL_REQUESTED: "approval.requested",
  APPROVAL_GRANTED: "approval.granted",
  APPROVAL_USED: "approval.used",

  // Appointment
  APPOINTMENT_BOOKED: "appointment.booked",
  APPOINTMENT_UPDATED: "appointment.updated",
  APPOINTMENT_CONFIRMED: "appointment.confirmed",
  APPOINTMENT_CHECKED_IN: "appointment.checked_in",
  APPOINTMENT_IN_SERVICE: "appointment.in_service",
  APPOINTMENT_COMPLETED: "appointment.completed",
  APPOINTMENT_CANCELLED: "appointment.cancelled",
  APPOINTMENT_NO_SHOW: "appointment.no_show",
  APPOINTMENT_RESCHEDULED: "appointment.rescheduled",
  APPOINTMENT_TIME_CHANGED: "appointment.time_changed",
  APPOINTMENT_STAFF_CHANGED: "appointment.staff_changed",
  APPOINTMENT_SERVICES_CHANGED: "appointment.services_changed",

  // Visit
  VISIT_CREATED: "visit.created",

  // Inbox
  INBOX_ITEM_CREATED: "inbox_item.created",
  INBOX_ITEM_RESOLVED: "inbox_item.resolved",

  // Payment
  INVOICE_CREATED: "invoice.created",
  INVOICE_FINALIZED: "invoice.finalized",
  INVOICE_LOCKED: "invoice.locked",
  INVOICE_UNLOCKED: "invoice.unlocked",
  INVOICE_REFUNDED: "invoice.refunded",
  PAYMENT_RECEIVED: "payment.received",
  SETTLEMENT_COMPLETED: "settlement.completed",
  REFUND_ISSUED: "refund.issued",

  // Ledger
  FINANCIAL_LEDGER_POSTED: "ledger.posted",

  // Membership
  MEMBERSHIP_PURCHASED: "membership.purchased",
  MEMBERSHIP_RENEWED: "membership.renewed",
  MEMBERSHIP_EXPIRED: "membership.expired",
  MEMBERSHIP_CANCELLED: "membership.cancelled",
  MEMBERSHIP_BENEFIT_APPLIED: "membership.benefit_applied",

  // Package
  PACKAGE_PURCHASED: "package.purchased",
  PACKAGE_REDEEMED: "package.redeemed",
  PACKAGE_EXPIRED: "package.expired",
  PACKAGE_EXHAUSTED: "package.exhausted",

  // Sellable Assets
  ASSET_ISSUED: "asset.issued",
  ASSET_REGENERATED: "asset.regenerated",
  ASSET_VERIFIED: "asset.verified",
  ASSET_EXPIRED: "asset.expired",
  
  // Gift Cards
  GIFT_CARD_ISSUED: "gift_card.issued",
  GIFT_CARD_REDEEMED: "gift_card.redeemed",

  // Missing P0 Events
  GUEST_RETURNED: "guest.returned",
  GUEST_CHURNED: "guest.churned",
  GUEST_RISK_LEVEL_CHANGED: "guest.risk_level_changed",
  APPOINTMENT_RUNNING_LATE: "appointment.running_late",
  APPOINTMENT_STAFF_REASSIGNED: "appointment.staff_reassigned",
  SERVICE_EXECUTION_STARTED: "service_execution.started",
  SERVICE_EXECUTION_COMPLETED: "service_execution.completed",
  CONSULTATION_COMPLETED: "consultation.completed",
  JOURNEY_STEP_COMPLETED: "journey.step_completed",
  JOURNEY_STALLED: "journey.stalled",
  JOURNEY_ABANDONED: "journey.abandoned",
  CARE_PLAN_ITEM_COMPLETED: "care_plan.item_completed",
  OUTCOME_IMPROVED: "outcome.improved",
  OUTCOME_DECLINED: "outcome.declined",
  RECOVERY_INITIATED: "recovery.initiated",
  RECOVERY_SUCCEEDED: "recovery.succeeded",
  RECOVERY_FAILED: "recovery.failed",
  COMMUNICATION_SENT: "communication.sent",
  COMMUNICATION_DELIVERED: "communication.delivered",
  COMMUNICATION_FAILED: "communication.failed",
  WAITLIST_MATCHED: "waitlist.matched",
  RESOURCE_CONFLICT_DETECTED: "resource.conflict_detected",
  SCHEDULE_CONFLICT_DETECTED: "schedule.conflict_detected",
  FORMULA_RECORDED: "formula.recorded",
  YIELD_OPPORTUNITY_IDENTIFIED: "yield.opportunity_identified",
  
  // Missing P1 Events
  GUEST_PREFERENCE_CHANGED: "guest.preference_changed",
  GUEST_NETWORK_EXPANDED: "guest.network_expanded",
  MEMBERSHIP_USAGE_ANOMALY: "membership.usage_anomaly",
  MEMBERSHIP_APPROACHING_RENEWAL: "membership.approaching_renewal",
  PACKAGE_SESSIONS_LOW: "package.sessions_low",
  STAFF_UTILIZATION_THRESHOLD: "staff.utilization_threshold",
  STAFF_CERTIFICATION_EXPIRING: "staff.certification_expiring",
  INVENTORY_REORDER_POINT: "inventory.reorder_point",
  BUSINESS_HEALTH_CHANGED: "business.health_changed",
  DAILY_SETTLEMENT_DISCREPANCY: "daily_settlement.discrepancy",

  // Missing P2 Events
  GUEST_MILESTONE_REACHED: "guest.milestone_reached",
  GUEST_REFERRAL_CONVERTED: "guest.referral_converted",
  SERVICE_POPULARITY_CHANGED: "service.popularity_changed",
  STAFF_PERFORMANCE_MILESTONE: "staff.performance_milestone",
  WORKSPACE_CAPACITY_FORECAST_CHANGED: "workspace.capacity_forecast_changed",

  // Inventory
  STOCK_ADJUSTED: "stock.adjusted",
  STOCK_LOW_ALERT: "stock.low_alert",
  PRODUCT_CONSUMED: "stock.product_consumed",
} as const

// Initialize listeners (using require to avoid hoisting circular dependency)
if (typeof window === "undefined") {
  require("./events.init")
}
