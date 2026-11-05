// AdoreU — Session Loader
// Loads the current user's workspace context from the database
// Seamlessly supplies an operational Demo Owner session if unauthenticated

import { cache } from "react"
import type { WorkspaceContextValue } from "@/lib/workspace-context"
import { isFeatureEnabled } from "@/lib/feature-flags"
import { cookies } from "next/headers"
import { db } from "@/lib/db"
import { createClient } from "@/lib/supabase/server"

async function getDemoSession(): Promise<WorkspaceContextValue> {
  try {
    // 1. Try to find the fully-seeded operational Puzzles Salon
    const ws = await db.workspace.findFirst({
      where: {
        slug: 'puzzles-salon'
      },
      include: {
        memberships: {
          where: { status: 'active', role: { name: 'owner' } },
          include: { role: { include: { capabilities: true } }, user: true },
          take: 1
        }
      }
    })

    if (ws && ws.memberships.length > 0) {
      const membership = ws.memberships[0]
      const adminStaff = await db.teamMember.findFirst({
        where: { workspaceId: ws.id, deletedAt: null }
      }).catch(() => null)

      return {
        user: {
          id: membership.user.id,
          authId: membership.user.authId,
          email: membership.user.email,
          fullName: membership.user.fullName,
          avatarUrl: membership.user.avatarUrl,
        },
        workspace: {
          id: ws.id,
          name: ws.name,
          slug: ws.slug,
          type: ws.type,
          timezone: ws.timezone,
          currency: ws.currency,
          logoUrl: ws.logoUrl,
          autoLockTimeout: ws.autoLockTimeout,
        },
        membership: {
          id: membership.id,
          roleId: membership.roleId,
          roleName: membership.role?.name || "owner",
          isPrimaryOwner: true,
          capabilities: ["*"], // Grant all capabilities in demo mode
          experienceTemplate: "owner_experience",
          staffId: adminStaff?.id,
        },
        features: {
          liveFloorIntelligence: true,
          revenuePulse: true,
        },
        isLocked: false,
      }
    }

    // 2. Fallback to any operational workspace if Puzzles Salon was not found
    const anyWs = await db.workspace.findFirst({
      where: { onboardingStage: "operational" },
      include: {
        memberships: {
          where: { status: "active" },
          include: { role: { include: { capabilities: true } }, user: true },
          take: 1
        }
      }
    })

    if (anyWs && anyWs.memberships.length > 0) {
      const membership = anyWs.memberships[0]
      const adminStaff = await db.teamMember.findFirst({
        where: { workspaceId: anyWs.id, deletedAt: null }
      }).catch(() => null)

      return {
        user: {
          id: membership.user.id,
          authId: membership.user.authId,
          email: membership.user.email,
          fullName: membership.user.fullName,
          avatarUrl: membership.user.avatarUrl,
        },
        workspace: {
          id: anyWs.id,
          name: anyWs.name,
          slug: anyWs.slug,
          type: anyWs.type,
          timezone: anyWs.timezone,
          currency: anyWs.currency,
          logoUrl: anyWs.logoUrl,
          autoLockTimeout: anyWs.autoLockTimeout,
        },
        membership: {
          id: membership.id,
          roleId: membership.roleId,
          roleName: membership.role?.name || "owner",
          isPrimaryOwner: true,
          capabilities: ["*"],
          experienceTemplate: "owner_experience",
          staffId: adminStaff?.id,
        },
        features: {
          liveFloorIntelligence: true,
          revenuePulse: true,
        },
        isLocked: false,
      }
    }
  } catch (err) {
    console.warn("[getDemoSession] DB query failed, using static demo session fallback:", err)
  }

  // 3. Resilient in-memory fallback matching Puzzles Salon database records
  return {
    user: {
      id: "cmqnmsr6t00015jpezcewtk2l",
      authId: "dev-seed-auth-001",
      email: "nisha@puzzles.salon",
      fullName: "Nisha (Salon Owner)",
      avatarUrl: null,
    },
    workspace: {
      id: "cmqnmsr0q00005jpebz7mn57a",
      name: "Puzzles Salon",
      slug: "puzzles-salon",
      type: "salon",
      timezone: "Asia/Kolkata",
      currency: "INR",
      logoUrl: null,
      autoLockTimeout: 60,
    },
    membership: {
      id: "cmqnmsrvy00055jpedsm43ks8",
      roleId: "cmqnmsrcl00025jpeqimc3lx5",
      roleName: "owner",
      isPrimaryOwner: true,
      capabilities: ["*"],
      experienceTemplate: "owner_experience",
      staffId: "cmqnmss4100065jpe2s24xeqv",
    },
    features: {
      liveFloorIntelligence: true,
      revenuePulse: true,
    },
    isLocked: false,
  }
}

export const loadSession = cache(async (): Promise<WorkspaceContextValue> => {
  let sessionToReturn: WorkspaceContextValue | null = null;

  // LAYER 1: Authenticated session resolution (fail-safe)
  try {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (authUser) {
      const user = await db.user.findUnique({
        where: { authId: authUser.id },
      })

      if (user) {
        const membership = await db.userWorkspaceMembership.findFirst({
          where: {
            userId: user.id,
            status: "active",
          },
          include: {
            workspace: true,
            role: {
              include: {
                capabilities: true
              }
            },
          },
          orderBy: {
            joinedAt: "desc",
          },
        })

        if (membership) {
          const adminStaff = await db.teamMember.findFirst({
            where: { userId: user.id, workspaceId: membership.workspace.id, deletedAt: null }
          }).catch(() => null)

          sessionToReturn = {
            user: {
              id: user.id,
              authId: user.authId,
              email: user.email,
              fullName: user.fullName,
              avatarUrl: user.avatarUrl,
            },
            workspace: {
              id: membership.workspace.id,
              name: membership.workspace.name,
              slug: membership.workspace.slug,
              type: membership.workspace.type,
              timezone: membership.workspace.timezone,
              currency: membership.workspace.currency,
              logoUrl: membership.workspace.logoUrl,
              autoLockTimeout: membership.workspace.autoLockTimeout,
            },
            membership: {
              id: membership.id,
              roleId: membership.roleId,
              roleName: membership.role.name,
              isPrimaryOwner: membership.isPrimaryOwner,
              capabilities: membership.role.capabilities?.map((c: any) => c.capabilityCode) || ["*"],
              experienceTemplate: membership.role.experienceTemplate || "owner_experience",
              staffId: adminStaff?.id,
            },
            features: {
              liveFloorIntelligence: await isFeatureEnabled(membership.workspace.id, "live_floor_intelligence").catch(() => true),
              revenuePulse: await isFeatureEnabled(membership.workspace.id, "revenue_pulse").catch(() => true),
            },
            isLocked: false,
          }
        }
      }
    }
  } catch (err: any) {
    if (err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.warn("[loadSession] Supabase auth check error:", err)
  }

  // LAYER 1.5: Fallback to seamless Demo Owner session if not logged in
  if (!sessionToReturn) {
    sessionToReturn = await getDemoSession()
  }

  // LAYER 2: Staff PIN override (if staff PIN is used)
  try {
    const cookieStore = await cookies()
    const staffId = cookieStore.get("adoreu_staff_id")?.value
    const isLocked = cookieStore.get("adoreu_locked")?.value === "true"

    if (isLocked) {
      sessionToReturn.isLocked = true
    }

    if (staffId && !isLocked) {
      const staff = await db.teamMember.findFirst({
        where: { id: staffId, workspaceId: sessionToReturn.workspace.id, deletedAt: null },
        include: { 
          user: true,
          assignedRole: {
            include: { capabilities: true }
          }
        }
      })

      if (staff) {
        let staffRole = staff.assignedRole;
        if (!staffRole && staff.roleLegacy) {
          staffRole = await db.role.findFirst({
            where: { workspaceId: sessionToReturn.workspace.id, name: staff.roleLegacy },
            include: { capabilities: true }
          }) as any;
        }

        sessionToReturn.user = {
          id: staff.userId || staff.id,
          authId: staff.user?.authId || `staff-auth-${staff.id}`,
          email: staff.email || staff.user?.email || "staff@adoreu.local",
          fullName: staff.fullName,
          avatarUrl: staff.avatarUrl
        }

        sessionToReturn.membership = {
          id: `staff-membership-${staff.id}`,
          roleId: staffRole?.id || "mock-role",
          roleName: staffRole?.name || "professional",
          isPrimaryOwner: staffRole?.name === "owner",
          capabilities: staffRole?.capabilities?.map((c: any) => c.capabilityCode) || [],
          experienceTemplate: staffRole?.experienceTemplate || "professional_experience",
          staffId: staff.id
        }
      }
    }
  } catch (e: any) {
    if (e.digest === 'DYNAMIC_SERVER_USAGE') {
      throw e;
    }
    console.error("[loadSession] Failed to apply staff PIN override", e)
  }

  return sessionToReturn
})
