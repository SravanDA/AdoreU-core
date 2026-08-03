import { db } from "@/lib/db"
import { Prisma } from "@prisma/client"

export class LoyaltyProgramService {
  /**
   * Gets or creates the default loyalty program for a workspace
   */
  static async getProgram(workspaceId: string) {
    const program = await db.loyaltyProgram.upsert({
      where: { workspaceId },
      create: {
        workspaceId,
        isActive: false,
        pointsPerDollar: 1,
        redemptionRatio: 100, // 100 points = $1
      },
      update: {}
    })

    const tiers = await db.loyaltyTier.findMany({
      where: { workspaceId },
      orderBy: { sortOrder: 'asc' }
    })

    // If no tiers exist, create default tiers
    if (tiers.length === 0) {
      await db.loyaltyTier.createMany({
        data: [
          { workspaceId, name: 'Bronze', minPoints: 0, earnMultiplier: 1.0, hexColor: '#CD7F32', sortOrder: 1 },
          { workspaceId, name: 'Silver', minPoints: 500, earnMultiplier: 1.25, hexColor: '#C0C0C0', sortOrder: 2 },
          { workspaceId, name: 'Gold', minPoints: 2000, earnMultiplier: 1.5, hexColor: '#FFD700', sortOrder: 3 },
          { workspaceId, name: 'Platinum', minPoints: 5000, earnMultiplier: 2.0, hexColor: '#E5E4E2', sortOrder: 4 },
        ]
      })
      
      const newTiers = await db.loyaltyTier.findMany({
        where: { workspaceId },
        orderBy: { sortOrder: 'asc' }
      })
      
      return { program, tiers: newTiers }
    }

    return { program, tiers }
  }

  static async updateProgram(workspaceId: string, data: Prisma.LoyaltyProgramUpdateInput) {
    return db.loyaltyProgram.update({
      where: { workspaceId },
      data
    })
  }

  static async upsertTier(workspaceId: string, tierId: string | undefined, data: Omit<Prisma.LoyaltyTierCreateInput, 'workspace'>) {
    if (tierId) {
      return db.loyaltyTier.update({
        where: { id: tierId },
        data
      })
    } else {
      return db.loyaltyTier.create({
        data: {
          ...data,
          workspace: { connect: { id: workspaceId } }
        }
      })
    }
  }

  static async deleteTier(tierId: string) {
    return db.loyaltyTier.delete({
      where: { id: tierId }
    })
  }
}
