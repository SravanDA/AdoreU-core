import { db } from "./db"

export interface CapabilityContext {
  workspaceId: string
  userId: string
  capabilityCode: string
  approvalToken?: string
}

export interface CapabilityResolution {
  granted: boolean
  scope: string
  requiresApproval: boolean
  reason: string
}

export function requireScope(resolution: CapabilityResolution, recordStaffId: string | null | undefined, currentStaffId: string): void {
  if (resolution.scope === "own" && recordStaffId !== currentStaffId) {
    throw new Error("You can only access your own records")
  }
}

export async function resolveCapability(ctx: CapabilityContext): Promise<CapabilityResolution> {
  // DEV_BYPASS_AUTH for mock admin
  // SECURITY: Double-guarded — only active when both NODE_ENV and VERCEL_ENV are non-production.
  // Accidentally setting DEV_BYPASS_AUTH=true in a production environment has NO effect.
  const isProductionEnv = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production"
  if (
    !isProductionEnv &&
    process.env.DEV_BYPASS_AUTH === "true" &&
    (ctx.userId === "dev-admin-001" || ctx.userId === "dev-auth-001")
  ) {
    return { granted: true, scope: "all", requiresApproval: false, reason: "Dev Admin Bypass" }
  }

  const membership = await db.userWorkspaceMembership.findFirst({
    where: { userId: ctx.userId, workspaceId: ctx.workspaceId, status: "active" },
    include: {
      role: {
        include: {
          capabilities: {
            where: { capabilityCode: ctx.capabilityCode },
            include: { capability: true }
          }
        }
      }
    }
  })

  if (!membership) {
    // Fallback: Check if the userId is actually a TeamMember ID (Staff PIN login)
    const staff = await db.teamMember.findFirst({
      where: { id: ctx.userId, workspaceId: ctx.workspaceId, deletedAt: null },
      include: {
        assignedRole: {
          include: {
            capabilities: {
              where: { capabilityCode: ctx.capabilityCode },
              include: { capability: true }
            }
          }
        }
      }
    })
    
    if (staff) {
      if (staff.assignedRole?.name === "owner" || staff.roleLegacy === "owner") {
        return { granted: true, scope: "all", requiresApproval: false, reason: "Staff Owner implicitly granted all capabilities" }
      }
      
      let staffRole = staff.assignedRole;
      if (!staffRole && staff.roleLegacy) {
        staffRole = await db.role.findFirst({
          where: { name: staff.roleLegacy, workspaceId: ctx.workspaceId },
          include: {
            capabilities: {
              where: { capabilityCode: ctx.capabilityCode },
              include: { capability: true }
            }
          }
        }) as any;
      }
      
      const roleCap = staffRole?.capabilities[0]
      if (roleCap) {
        return { granted: true, scope: roleCap.scope, requiresApproval: roleCap.capability.requiresApproval, reason: "Granted via staff role" }
      }
    }

    return { granted: false, scope: "none", requiresApproval: false, reason: "No active membership in workspace" }
  }

  // Primary owner implicitly granted all capabilities
  if (membership.isPrimaryOwner || membership.role.name === "owner") {
    return { granted: true, scope: "all", requiresApproval: false, reason: "Owner implicitly granted all capabilities" }
  }

  const roleCap = membership.role.capabilities[0]

  if (!roleCap) {
    // Before failing, check for an active delegation
    const activeDelegation = await db.capabilityDelegation.findFirst({
      where: {
        workspaceId: ctx.workspaceId,
        delegateeId: ctx.userId,
        capabilityCodes: {
          has: ctx.capabilityCode
        },
        expiresAt: {
          gt: new Date()
        },
        revokedAt: null
      }
    })

    if (activeDelegation) {
      return { 
        granted: true, 
        scope: "workspace", // Delegated capabilities usually apply at the workspace level, but could inherit delegator's scope
        requiresApproval: false, // For simplicity, we assume delegations bypass standard approvals if explicitly granted
        reason: `Granted via temporary delegation from ${activeDelegation.delegatorId}` 
      }
    }

    return { granted: false, scope: "none", requiresApproval: false, reason: `Role ${membership.role.name} lacks capability ${ctx.capabilityCode}` }
  }

  return {
    granted: true,
    scope: roleCap.scope,
    requiresApproval: roleCap.capability.requiresApproval,
    reason: "Granted via role"
  }
}

export async function requireCapability(ctx: CapabilityContext): Promise<CapabilityResolution> {
  if (ctx.approvalToken) {
    // If an approval token is provided, verify and consume it atomically
    const approval = await db.approvalToken.findUnique({ where: { id: ctx.approvalToken } })
    if (!approval || approval.workspaceId !== ctx.workspaceId || approval.action !== ctx.capabilityCode || approval.status !== "active") {
      throw new Error(`Invalid, mismatched, or already used approval token.`)
    }
    
    // Actually consume it atomically
    const result = await db.approvalToken.updateMany({
      where: { id: ctx.approvalToken, status: "active" },
      data: { status: "used" },
    })
    
    if (result.count === 0) {
      throw new Error(`Approval token was used concurrently.`)
    }
    return { granted: true, scope: "all", requiresApproval: false, reason: "Granted via single-use approval token" }
  }

  const resolution = await resolveCapability(ctx)
  if (!resolution.granted) {
    throw new Error(`Forbidden: Requires capability ${ctx.capabilityCode}`)
  }
  
  if (resolution.requiresApproval && !ctx.approvalToken) {
    throw new Error(`Action requires explicit approval. Submit a request first.`)
  }

  return resolution
}

export async function checkCapability(ctx: CapabilityContext): Promise<boolean> {
  const resolution = await resolveCapability(ctx)
  return resolution.granted
}

/**
 * Enforces data scope on Prisma queries based on the resolved capability scope.
 * - 'all' or 'workspace': No additional filtering, sees everything in workspace.
 * - 'location': Only sees data tied to locations the user is assigned to (stubbed to use context location if available).
 * - 'own': Only sees data where ownerIdField matches userId.
 */
export function enforceScope(
  resolution: CapabilityResolution, 
  userId: string, 
  ownerIdField: string = "teamMemberId"
): Record<string, any> {
  if (!resolution.granted) {
    // If not granted, they see nothing (guaranteed impossible where clause)
    return { id: "impossible_not_granted" }
  }

  if (resolution.scope === "all" || resolution.scope === "workspace") {
    return {} // No extra filters
  }

  if (resolution.scope === "own") {
    return { [ownerIdField]: userId }
  }

  if (resolution.scope === "location") {
    // In a multi-location setup, you would filter by the user's allowed locations.
    // Assuming simple fallback to 'own' for now if locations aren't fully implemented in the query.
    return { [ownerIdField]: userId } 
  }

  // Unknown scope
  return { id: "impossible_unknown_scope" }
}
