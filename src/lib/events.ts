// AdoreU — Event Bus Foundation
// Source: Engineering Constitution — Event Constitution
// Rule: Events are first-class citizens. Every meaningful business action emits an event.

export type EventHandler<T = unknown> = (payload: T) => void | Promise<void>

interface EventBus {
  emit: <T>(eventType: string, payload: T) => Promise<void>
  on: <T>(eventType: string, handler: EventHandler<T>) => void
  off: (eventType: string, handler: EventHandler) => void
}

// Simple synchronous event dispatcher for v1
// Future: Replace with a message queue (e.g., BullMQ) for async processing
const handlers = new Map<string, Set<EventHandler>>()

export const eventBus: EventBus = {
  async emit<T>(eventType: string, payload: T) {
    const eventHandlers = handlers.get(eventType)
    if (!eventHandlers) return

    const promises: Promise<void>[] = []
    for (const handler of eventHandlers) {
      try {
        const result = handler(payload)
        if (result instanceof Promise) {
          promises.push(result)
        }
      } catch (error) {
        console.error(`[EventBus] Error in handler for ${eventType}:`, error)
      }
    }

    // Await all async handlers
    if (promises.length > 0) {
      await Promise.allSettled(promises)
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
}

// ============================================================
// Domain Event Types — will grow as domains are built
// ============================================================

export interface DomainEvent {
  type: string
  workspaceId: string
  entityType: string
  entityId: string
  timestamp: Date
  performedBy?: string
  payload: Record<string, unknown>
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
  CUSTOMER_ARCHIVED: "customer.archived",
  CUSTOMER_HEALTH_CHANGED: "customer.health_changed",
  CUSTOMER_VIP_STATUS_CHANGED: "customer.vip_status_changed",

  // Relationship
  MEMORY_CREATED: "memory.created",
  FEEDBACK_RECEIVED: "feedback.received",
  FEEDBACK_RESOLVED: "feedback.resolved",

  // Service
  SERVICE_CREATED: "service.created",
  SERVICE_UPDATED: "service.updated",
  SERVICE_DEACTIVATED: "service.deactivated",

  // Team
  TEAM_MEMBER_CREATED: "team_member.created",
  TEAM_MEMBER_UPDATED: "team_member.updated",
  TEAM_MEMBER_STATUS_CHANGED: "team_member.status_changed",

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

  // Visit
  VISIT_CREATED: "visit.created",

  // Payment
  INVOICE_CREATED: "invoice.created",
  INVOICE_FINALIZED: "invoice.finalized",
  INVOICE_REFUNDED: "invoice.refunded",
  PAYMENT_RECEIVED: "payment.received",
  SETTLEMENT_COMPLETED: "settlement.completed",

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

  // Inventory
  STOCK_ADJUSTED: "stock.adjusted",
  STOCK_LOW_ALERT: "stock.low_alert",
  PRODUCT_CONSUMED: "stock.product_consumed",
} as const

// Initialize listeners (using require to avoid hoisting circular dependency)
if (typeof window === "undefined") {
  require("./events.init")
}
