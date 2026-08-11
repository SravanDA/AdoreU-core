// AdoreU — Session Loader
// Loads the current user's workspace context from the database
// DEV_BYPASS_AUTH=true returns a mock admin session

import { redirect } from "next/navigation"
import { cache } from "react"
import type { WorkspaceContextValue } from "@/lib/workspace-context"
import { isFeatureEnabled } from "@/lib/feature-flags"
import { cookies } from "next/headers"
import { db } from "@/lib/db"
import { createClient } from "@/lib/supabase/server"

export const loadSession = cache(async (): Promise<WorkspaceContextValue> => {
  let sessionToReturn: WorkspaceContextValue;

  const cookieStore = await cookies()
  const hasDevBypass = cookieStore.get("adoreu_dev_bypass")?.value === "ted@himym.com"

  if (process.env.NODE_ENV !== "production" && process.env.DEV_BYPASS_AUTH === "true" && hasDevBypass) {
    const ws = await db.workspace.findFirst({
      where: {
        slug: 'puzzles-salon'
      },
      include: {
        memberships: {
          include: { role: true, user: true },
          take: 1
        }
      }
    })

    if (!ws || ws.memberships.length === 0) {
      throw new Error("Puzzles Salon workspace not found. Please run npm run db:seed first.")
    }

    const membership = ws.memberships[0]

    sessionToReturn = {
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
        roleName: membership.role.name,
        isPrimaryOwner: membership.isPrimaryOwner,
        capabilities: ["*"], // Dev bypass has all capabilities
        experienceTemplate: membership.role.experienceTemplate || "owner_experience",
      },
      features: {
        liveFloorIntelligence: true,
        revenuePulse: true,
      },
      isLocked: false,
    }
  } else {
    // Real auth flow
    let authUserId: string | undefined;

  if (!authUserId) {
    const supabase = await createClient()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      redirect("/login?clear=1")
    }
    authUserId = authUser.id;
  }

  const user = await db.user.findUnique({
    where: { authId: authUserId },
  })

  if (!user) {
    redirect("/login?clear=1")
  }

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

  if (!membership) {
    redirect("/login?clear=1")
  }

  const adminStaff = await db.teamMember.findFirst({
    where: { userId: user.id, workspaceId: membership.workspace.id, deletedAt: null }
  })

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
      capabilities: membership.role.capabilities?.map((c: any) => c.capabilityCode) || [],
      experienceTemplate: membership.role.experienceTemplate || "professional_experience",
      staffId: adminStaff?.id,
    },
    features: {
      liveFloorIntelligence: await isFeatureEnabled(membership.workspace.id, "live_floor_intelligence"),
      revenuePulse: await isFeatureEnabled(membership.workspace.id, "revenue_pulse"),
    },
    isLocked: false,
  }
  } // END OF REAL AUTH FLOW ELSE BLOCK

  // LAYER 2: Staff PIN override
  try {
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    const staffId = cookieStore.get("adoreu_staff_id")?.value
    const isLocked = cookieStore.get("adoreu_locked")?.value === "true"

    if (isLocked) {
      sessionToReturn.isLocked = true
    }

    if (staffId && !isLocked) {
      const { db } = await import("@/lib/db")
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
        // Fallback for legacy role if assignedRole is not yet migrated
        let staffRole = staff.assignedRole;
        if (!staffRole && staff.roleLegacy) {
          staffRole = await db.role.findFirst({
            where: { workspaceId: sessionToReturn.workspace.id, name: staff.roleLegacy },
            include: { capabilities: true }
          }) as any;
        }

        sessionToReturn.user = {
          id: staff.userId || staff.id, // Fallback to team member ID
          authId: staff.user?.authId || `staff-auth-${staff.id}`,
          email: staff.email || staff.user?.email || "staff@adoreu.local",
          fullName: staff.fullName,
          avatarUrl: staff.avatarUrl
        }

        sessionToReturn.membership = {
          id: `staff-membership-${staff.id}`,
          roleId: staffRole?.id || "mock-role",
          roleName: staffRole?.name || "professional",
          isPrimaryOwner: staffRole?.name === "owner", // Owner override
          capabilities: staffRole?.capabilities?.map((c: any) => c.capabilityCode) || [],
          experienceTemplate: staffRole?.experienceTemplate || "professional_experience",
          staffId: staff.id
        }
      }
    }
  } catch (e: any) {
    // Rethrow Next.js dynamic rendering bailouts so the framework can properly track dynamic usage
    if (e.digest === 'DYNAMIC_SERVER_USAGE') {
      throw e;
    }
    console.error("[loadSession] Failed to apply staff PIN override", e)
  }

  return sessionToReturn
})
