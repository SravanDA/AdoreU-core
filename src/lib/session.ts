// AdoreU — Session Loader
// Loads the current user's workspace context from the database
// DEV_BYPASS_AUTH=true returns a mock admin session

import { redirect } from "next/navigation"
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
  },
}

export async function loadSession(): Promise<WorkspaceContextValue> {
  // Dev bypass — load real workspace from DB to match seeded data
  if (process.env.DEV_BYPASS_AUTH === "true") {
    try {
      const { db } = await import("@/lib/db")
      const workspace = await db.workspace.findFirst({ where: { slug: "puzzles-salon" } })
      if (workspace) {
        return {
          ...DEV_ADMIN_SESSION,
          workspace: {
            id: workspace.id,
            name: workspace.name,
            slug: workspace.slug,
            type: workspace.type,
            timezone: workspace.timezone,
            currency: workspace.currency,
            logoUrl: workspace.logoUrl,
          },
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
    redirect("/login")
  }

  const user = await db.user.findUnique({
    where: { authId: authUser.id },
  })

  if (!user) {
    redirect("/login")
  }

  const membership = await db.userWorkspaceMembership.findFirst({
    where: {
      userId: user.id,
      status: "active",
    },
    include: {
      workspace: true,
      role: true,
    },
    orderBy: {
      joinedAt: "desc",
    },
  })

  if (!membership) {
    redirect("/login")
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
    },
  }
}
