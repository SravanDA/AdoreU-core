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

// Mock admin session for dev bypass
const DEV_ADMIN_SESSION: WorkspaceContextValue = {
  user: {
    id: "dev-admin-001",
    authId: "dev-auth-001",
    email: "nisha@puzzles.salon",
    fullName: "Nisha",
    avatarUrl: null,
  },
  workspace: {
    id: "dev-workspace-001",
    name: "Puzzles Salon",
    slug: "puzzles-salon",
    type: "salon",
    timezone: "Asia/Kolkata",
    currency: "INR",
    logoUrl: null,
    autoLockTimeout: 5,
  },
  membership: {
    id: "dev-membership-001",
    roleId: "dev-role-001",
    roleName: "owner",
    isPrimaryOwner: true,
    capabilities: [],
    experienceTemplate: "owner_experience",
  },
  features: {
    liveFloorIntelligence: false,
    revenuePulse: false,
  },
  isLocked: false,
}

export const loadSession = cache(async (): Promise<WorkspaceContextValue> => {
  let sessionToReturn: WorkspaceContextValue;

  if (process.env.DEV_BYPASS_AUTH === "true") {
    // Prevent bypass in production runtime, but allow during static generation/builds
    const isBuild = process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
    // Allow NODE_ENV === 'production' for local testing (npm run start), but block on actual Vercel/AWS production deployments
    if (!isBuild && (process.env.VERCEL_ENV === "production" || process.env.AWS_EXECUTION_ENV)) {
      throw new Error("CRITICAL SECURITY ERROR: DEV_BYPASS_AUTH must not be set in production")
    }
    try {
      const cookieStore = await cookies()
      const mockAuthId = cookieStore.get("adoreu_mock_auth_id")?.value
      
      let user
      let workspace
      
      if (mockAuthId) {
        user = await db.user.findUnique({ where: { authId: mockAuthId } })
        if (user) {
          const membership = await db.userWorkspaceMembership.findFirst({
            where: { userId: user.id, status: "active" },
            include: { workspace: true }
          })
          if (membership) {
            workspace = membership.workspace
          }
        }
      } 
      
      // Fallback to demo admin if no mock cookie
      if (!workspace || !user) {
        workspace = await db.workspace.findFirst({ where: { slug: "puzzles-salon" } })
        user = await db.user.findFirst({ where: { email: "nisha@puzzles.salon" } })
      }
      
      if (workspace && user) {
        const membership = await db.userWorkspaceMembership.findFirst({
          where: { userId: user.id, workspaceId: workspace.id, status: "active" },
          include: { 
            role: {
              include: {
                capabilities: true
              }
            } 
          }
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
            id: workspace.id,
            name: workspace.name,
            slug: workspace.slug,
            type: workspace.type,
            timezone: workspace.timezone,
            currency: workspace.currency,
            logoUrl: workspace.logoUrl,
            autoLockTimeout: workspace.autoLockTimeout,
          },
          membership: membership ? {
            id: membership.id,
            roleId: membership.roleId,
            roleName: membership.role.name,
            isPrimaryOwner: membership.isPrimaryOwner,
            capabilities: membership.role.capabilities?.map((c: any) => c.capabilityCode) || [],
            experienceTemplate: membership.role.experienceTemplate || "professional_experience",
          } : DEV_ADMIN_SESSION.membership,
          features: {
            liveFloorIntelligence: await isFeatureEnabled(workspace.id, "live_floor_intelligence"),
            revenuePulse: await isFeatureEnabled(workspace.id, "revenue_pulse"),
          },
          isLocked: false,
        }
      } else {
        sessionToReturn = DEV_ADMIN_SESSION
      }
    } catch {
      sessionToReturn = DEV_ADMIN_SESSION
    }
  } else {
    // Real auth flow
    const supabase = await createClient()

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (!authUser) {
      redirect("/login?clear=1")
    }

    const user = await db.user.findUnique({
      where: { authId: authUser.id },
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
  }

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
