"use server"

import { db } from "@/lib/db"
import { loadSession } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { getResourceAnalytics } from "../services/resource-analytics.service"
import { ResourceType, ResourceStatus } from "@prisma/client"
import { withAuth } from "@/lib/action-guards"

export const getResourceIntelligenceAction = withAuth(async (session) => {
  return getResourceAnalytics(session.workspace.id)
})

export const createResourceAction = withAuth(async (session, data: {
  name: string
  type: ResourceType
  status?: ResourceStatus
  description?: string
  location?: string
  capacity?: number
  revenueTier?: string
}) => {
  const workspace = session.workspace
  
  // Pack metadata into description since schema is locked
  const meta = {
    location: data.location || "Main Floor",
    capacity: data.capacity || 1,
    revenueTier: data.revenueTier || "Standard",
    originalDescription: data.description || ""
  }
  
  const resource = await db.resource.create({
    data: {
      workspaceId: workspace.id,
      name: data.name,
      type: data.type,
      status: data.status || "available",
      description: JSON.stringify(meta),
    }
  })
  
  revalidatePath("/operations")
  return resource
})

export const deleteResourceAction = withAuth(async (session, id: string) => {
  const workspace = session.workspace
  
  // Soft delete / inactive
  await db.resource.update({
    where: { id, workspaceId: workspace.id },
    data: { status: "inactive" }
  })
  
  revalidatePath("/operations")
  return true
})
