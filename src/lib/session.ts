// AdoreU — Session Loader
// Loads the current user's workspace context from the database
// DEV_BYPASS_AUTH=true returns a mock admin session

import { redirect } from "next/navigation"
import { cache } from "react"
import type { WorkspaceContextValue } from "@/lib/workspace-context"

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
  },
  membership: {
    id: "dev-membership-001",
    roleId: "dev-role-001",
    roleName: "owner",
    isPrimaryOwner: true,
    capabilities: [],
    experienceTemplate: "owner_experience",
  },
}

export const loadSession = cache(async (): Promise<WorkspaceContextValue> => {
  // Dev bypass — load real workspace from DB to match seeded data or mock session
  if (process.env.DEV_BYPASS_AUTH === "true") {
    // Prevent bypass in production runtime, but allow during static generation/builds
    const isBuild = process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
    // Allow NODE_ENV === 'production' for local testing (npm run start), but block on actual Vercel/AWS production deployments
    if (!isBuild && (process.env.VERCEL_ENV === "production" || process.env.AWS_EXECUTION_ENV)) {
      throw new Error("CRITICAL SECURITY ERROR: DEV_BYPASS_AUTH must not be set in production")
    }
    try {
      const { cookies } = await import("next/headers")
      const cookieStore = await cookies()
      const mockAuthId = cookieStore.get("adoreu_mock_auth_id")?.value

      const { db } = await import("@/lib/db")
      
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

        return {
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
          },
          membership: membership ? {
            id: membership.id,
            roleId: membership.roleId,
            roleName: membership.role.name,
            isPrimaryOwner: membership.isPrimaryOwner,
            capabilities: membership.role.capabilities?.map((c: any) => c.capabilityCode) || [],
            experienceTemplate: membership.role.experienceTemplate || "professional_experience",
          } : DEV_ADMIN_SESSION.membership,
        }
      }
    } catch {
      // Fallback to mock
    }
    return DEV_ADMIN_SESSION
  }

  // Real auth flow
  const { createClient } = await import("@/lib/supabase/server")
  const { db } = await import("@/lib/db")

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

  return {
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
    },
    membership: {
      id: membership.id,
      roleId: membership.roleId,
      roleName: membership.role.name,
      isPrimaryOwner: membership.isPrimaryOwner,
      capabilities: membership.role.capabilities?.map((c: any) => c.capabilityCode) || [],
      experienceTemplate: membership.role.experienceTemplate || "professional_experience",
    },
  }
})
