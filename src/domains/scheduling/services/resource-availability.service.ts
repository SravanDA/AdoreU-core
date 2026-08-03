import { db } from "@/lib/db"
import { ResourceType, ResourceStatus } from "@prisma/client"

export const resourceAvailabilityService = {
  async listResources(workspaceId: string, filters?: { type?: ResourceType, status?: ResourceStatus }) {
    const resources = await db.resource.findMany({
      where: {
        workspaceId,
        ...(filters?.type ? { type: filters.type } : {}),
        ...(filters?.status ? { status: filters.status } : { status: { in: ["available", "occupied", "maintenance"] } })
      },
      orderBy: { sortOrder: 'asc' }
    })
    
    return resources
  }
}
