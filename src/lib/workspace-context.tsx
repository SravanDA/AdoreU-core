// AdoreU — Workspace Context
// Provides current workspace + user to all platform components
// Rule: Every query must respect workspace boundaries (Brain V3 §10)

"use client"

import { createContext, useContext, type ReactNode } from "react"

export interface WorkspaceUser {
  id: string
  authId: string
  email: string
  fullName: string
  avatarUrl?: string | null
}

export interface WorkspaceMembership {
  id: string
  roleId: string
  roleName: string
  isPrimaryOwner: boolean
  capabilities: string[]
  experienceTemplate: string
  staffId?: string
}

export interface Workspace {
  id: string
  name: string
  slug: string
  type: string
  timezone: string
  currency: string
  logoUrl?: string | null
  autoLockTimeout: number
}

export interface WorkspaceContextValue {
  user: WorkspaceUser
  workspace: Workspace
  membership: WorkspaceMembership
  features: {
    liveFloorIntelligence: boolean
    revenuePulse: boolean
  }
  isLocked: boolean
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({
  value,
  children,
}: {
  value: WorkspaceContextValue
  children: ReactNode
}) {
  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext)
  if (!context) {
    throw new Error(
      "useWorkspace must be used within a WorkspaceProvider. " +
      "Make sure this component is rendered inside the platform layout."
    )
  }
  return context
}

export function useWorkspaceId(): string {
  return useWorkspace().workspace.id
}

export function useCurrentUser(): WorkspaceUser {
  return useWorkspace().user
}
