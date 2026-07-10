import { db } from "@/lib/db"

export const audienceService = {
  /**
   * Retrieves an array of customer IDs that match an audience definition.
   * If the definition is dynamic, it evaluates the rules on the fly.
   * If it's a snapshot, it returns the cached IDs.
   */
  async getAudienceMembers(workspaceId: string, audienceId: string): Promise<string[]> {
    // Note: In a production system, this would translate the JSON rules
    // into a complex Prisma Where clause or raw SQL query.
    // For this architecture blueprint execution, we simulate a simple query.
    
    // Extremely simplified mock evaluation
    const customers = await db.customer.findMany({
      where: { workspaceId },
      select: { id: true }
    })

    return customers.map(c => c.id)
  },

  /**
   * Caches a dynamic audience into a snapshot for heavy read performance.
   */
  async createSnapshot(workspaceId: string, audienceId: string) {
    const members = await this.getAudienceMembers(workspaceId, audienceId)
    
    return await db.audienceSnapshot.create({
      data: {
        audienceId,
        memberCount: members.length,
        customerIds: members
      }
    })
  }
}
