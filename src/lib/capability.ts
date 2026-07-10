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

export async function requireCapability(ctx: CapabilityContext): Promise<void> {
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
      throw new Error(`Approval token was already consumed.`)
    }
    return // Bypasses normal RBAC
  }

  const resolution = await resolveCapability(ctx)
  if (!resolution.granted) {
    throw new Error(`Authorization failed: ${resolution.reason}`)
  }
}

export async function checkCapability(ctx: CapabilityContext): Promise<boolean> {
  const resolution = await resolveCapability(ctx)
  return resolution.granted
}
