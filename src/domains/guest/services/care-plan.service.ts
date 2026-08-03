import { db } from "@/lib/db"

export const carePlanService = {
  /**
   * Creates a new Care Plan for a customer.
   */
  async createCarePlan(
    workspaceId: string,
    customerId: string,
    outcomeId: string,
    consultationId: string,
    items: Array<{
      title: string
      type: "SERVICE" | "PRODUCT" | "HOMECARE"
      sequenceOrder: number
      description?: string
    }>,
    expiresAt?: Date
  ) {
    return db.carePlan.create({
      data: {
        workspaceId,
        customerId,
        outcomeId,
        consultationId,
        expiresAt,
        status: "active",
        items: {
          create: items.map(item => ({
            workspaceId,
            title: item.title,
            type: item.type,
            sequenceOrder: item.sequenceOrder,
            description: item.description,
            status: "PLANNED"
          }))
        }
      },
      include: {
        items: {
          orderBy: { sequenceOrder: 'asc' }
        }
      }
    })
  },

  /**
   * Retrieves a single Care Plan with its items.
   */
  async getCarePlan(workspaceId: string, planId: string) {
    return db.carePlan.findFirst({
      where: { id: planId, workspaceId },
      include: {
        items: {
          orderBy: { sequenceOrder: 'asc' }
        },
        outcome: true
      }
    })
  },

  /**
   * Lists active Care Plans for a customer.
   */
  async getCustomerCarePlans(workspaceId: string, customerId: string) {
    return db.carePlan.findMany({
      where: { workspaceId, customerId },
      include: {
        items: {
          orderBy: { sequenceOrder: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
  },

  /**
   * Marks a Care Plan Item as COMPLETED.
   */
  async completeSession(workspaceId: string, planId: string, itemId: string) {
    const item = await db.carePlanItem.findFirst({
      where: { id: itemId, carePlanId: planId, workspaceId }
    })
    
    if (!item) throw new Error("Care plan item not found")

    const updatedItem = await db.carePlanItem.update({
      where: { id: itemId },
      data: {
        status: "COMPLETED",
        completedAt: new Date()
      }
    })

    // Check if all items are completed
    const allItems = await db.carePlanItem.findMany({
      where: { carePlanId: planId }
    })

    const allCompleted = allItems.every(i => i.status === "COMPLETED" || i.status === "CANCELLED" || i.status === "SKIPPED")
    
    if (allCompleted) {
      await db.carePlan.update({
        where: { id: planId },
        data: { status: "completed" }
      })
    }

    return updatedItem
  },

  /**
   * Marks expired Care Plans based on `expiresAt`.
   */
  async processExpirations(workspaceId: string) {
    const now = new Date()
    
    const expiredPlans = await db.carePlan.findMany({
      where: {
        workspaceId,
        status: "active",
        expiresAt: { lt: now }
      }
    })

    for (const plan of expiredPlans) {
      await db.carePlan.update({
        where: { id: plan.id },
        data: { status: "expired" }
      })
    }
    
    return { expiredCount: expiredPlans.length }
  }
}
