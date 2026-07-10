import { db } from "./db"

/**
 * Enhanced Audit Logger
 * Tracks standard mutations, as well as sensitive views and security events.
 */
export const AuditLogger = {
  /**
   * Logs a standard entity mutation
   */
  logMutation: async (
    workspaceId: string,
    userId: string,
    entityType: string,
    entityId: string,
    action: "CREATE" | "UPDATE" | "DELETE",
    details?: { fieldName?: string; oldValue?: string; newValue?: string }
  ) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId,
          performedBy: userId,
          entityType,
          entityId,
          action,
          fieldName: details?.fieldName,
          oldValue: details?.oldValue,
          newValue: details?.newValue,
        }
      })
    } catch (e) {
      console.error("[AuditLogger] Failed to log mutation:", e)
    }
  },

  /**
   * Logs a security event (e.g. login, capability change)
   */
  logSecurityEvent: async (
    workspaceId: string | null,
    userId: string,
    eventAction: "LOGIN_SUCCESS" | "LOGIN_FAILED" | "CAPABILITY_GRANTED" | "CAPABILITY_REVOKED" | "DELEGATION_GRANTED",
    details?: string
  ) => {
    try {
      await db.auditLog.create({
        data: {
          workspaceId,
          performedBy: userId,
          entityType: "SECURITY_EVENT",
          entityId: userId,
          action: eventAction,
          newValue: details // Using newValue to store the details string
        }
      })
    } catch (e) {
      console.error("[AuditLogger] Failed to log security event:", e)
    }
  },

  /**
   * Logs a sensitive view event (e.g. viewing PII)
   */
  logSensitiveView: async (
    workspaceId: string,
    userId: string,
    entityType: string,
    entityId: string,
    fieldsViewed: string[]
  ) => {
    try {
      if (fieldsViewed.length === 0) return

      await db.auditLog.create({
        data: {
          workspaceId,
          performedBy: userId,
          entityType,
          entityId,
          action: "VIEW_SENSITIVE",
          fieldName: fieldsViewed.join(",")
        }
      })
    } catch (e) {
      console.error("[AuditLogger] Failed to log sensitive view:", e)
    }
  }
}
