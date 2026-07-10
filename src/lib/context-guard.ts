import { db } from "./db"
import { checkCapability } from "./capability"

export interface ActionContext {
  workspaceId: string
  userId: string
  entityId?: string
  entityType?: "appointment" | "customer" | "invoice" | "team_member"
  targetStatus?: string
  overrideContext?: boolean
}

export interface ContextGuard {
  code: string
  check: (ctx: ActionContext) => Promise<boolean>
  errorMessage: string
}

export class ContextViolationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ContextViolationError"
  }
}

/**
 * Validates a set of context guards against the current action context.
 * Throws a ContextViolationError if any guard fails.
 */
export async function requireContext(
  guards: ContextGuard[],
  ctx: ActionContext
): Promise<void> {
  // If the user has a master override capability and they explicitly request it, bypass context
  if (ctx.overrideContext) {
    const hasOverride = await checkCapability({ workspaceId: ctx.workspaceId, userId: ctx.userId, capabilityCode: "system:override_context" })
    if (hasOverride) {
      return
    }
  }

  for (const guard of guards) {
    const passed = await guard.check(ctx)
    if (!passed) {
      throw new ContextViolationError(`Context violation (${guard.code}): ${guard.errorMessage}`)
    }
  }
}

// ─── Guard Implementations ─────────────────────────────────────────

/**
 * Ensures that if the entity is assigned to a specific staff member,
 * only that Team Member member (or a Manager/Owner) can modify it.
 */
export const ownEntityGuard: ContextGuard = {
  code: "guard:own_entity",
  errorMessage: "You can only modify your own assigned entities unless you have management privileges.",
  check: async (ctx) => {
    if (!ctx.entityId || !ctx.entityType) return true // Nothing to guard

    // Check if the user is a manager or owner (bypass the own entity check)
    const isManagerOrOwner = await checkCapability({ workspaceId: ctx.workspaceId, userId: ctx.userId, capabilityCode: "team:manage" })
    if (isManagerOrOwner) return true

    if (ctx.entityType === "appointment") {
      const appointment = await db.appointment.findUnique({
        where: { id: ctx.entityId, workspaceId: ctx.workspaceId },
        select: { primaryStaffId: true }
      })
      if (!appointment) return false // Entity not found
      return appointment.primaryStaffId === ctx.userId
    }

    if (ctx.entityType === "team_member") {
      return ctx.entityId === ctx.userId
    }

    return true // Fallback for other entity types for now
  }
}

/**
 * Ensures that certain actions (like cash payments) only happen if the till is open.
 */
export const tillOpenGuard: ContextGuard = {
  code: "guard:till_open",
  errorMessage: "The cash register (till) must be open to perform this transaction.",
  check: async (ctx) => {
    // Look up the active till for this workspace
    const openTill = await db.tillShift.findFirst({
      where: {
        workspaceId: ctx.workspaceId,
        status: "open"
      }
    })
    
    return openTill !== null
  }
}

/**
 * Prevents booking outside of business hours without an override capability.
 */
export const businessHoursGuard: ContextGuard = {
  code: "guard:business_hours",
  errorMessage: "This action cannot be performed outside of standard business hours.",
  check: async (ctx) => {
    // In a full implementation, this would check the workspace's operating hours schedule in the DB.
    // For now, we perform a lightweight check (e.g. 8 AM to 8 PM local time).
    const hour = new Date().getHours()
    if (hour < 8 || hour >= 20) {
      // If outside hours, check if they have the override capability
      return await checkCapability({ workspaceId: ctx.workspaceId, userId: ctx.userId, capabilityCode: "booking:override_availability" })
    }
    return true
  }
}

/**
 * Ensures an appointment is in the correct state to be acted upon.
 */
export const appointmentStatusGuard: (allowedStatuses: string[]) => ContextGuard = (allowedStatuses) => ({
  code: "guard:appointment_status",
  errorMessage: `This action is only valid when the appointment is in one of the following states: ${allowedStatuses.join(", ")}.`,
  check: async (ctx) => {
    if (ctx.entityType !== "appointment" || !ctx.entityId) return true
    
    const appointment = await db.appointment.findUnique({
      where: { id: ctx.entityId, workspaceId: ctx.workspaceId },
      select: { status: true }
    })
    
    if (!appointment) return false
    return allowedStatuses.includes(appointment.status)
  }
})
