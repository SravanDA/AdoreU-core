import { logger } from "./logger"

export type AuditAction = 
  | "PAYMENT_PROCESSED"
  | "PAYMENT_REFUNDED"
  | "MEMBERSHIP_CREATED"
  | "MEMBERSHIP_CANCELED"
  | "INVENTORY_ADJUSTED"
  | "PRICING_CHANGED"
  | "USER_ROLE_UPDATED"
  | "PERMISSIONS_MODIFIED"

export interface AuditContext {
  actorId: string // User who performed the action (or "system")
  workspaceId: string
  resourceId: string // ID of the payment, user, inventory item, etc.
  resourceType: string
  metadata?: Record<string, unknown> // Previous/New values, IP address, etc.
}

/**
 * Business Audit Logger
 * 
 * Securely logs critical business operations for compliance and security monitoring.
 * In a serverless environment, writing to structured stdout (which is shipped to Datadog)
 * is often safer and more resilient than synchronous database writes for audit logs.
 */
export const AuditService = {
  log: (action: AuditAction, context: AuditContext) => {
    // We wrap the logger and inject `audit: true` so SIEMs / Log analyzers
    // can route these specifically to compliance dashboards or cold storage.
    logger.info(`[AUDIT] ${action} on ${context.resourceType}:${context.resourceId}`, {
      audit: true,
      action,
      ...context
    })
  }
}
