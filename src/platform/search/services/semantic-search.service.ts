import { db } from "@/lib/db"

export class SemanticSearchService {
  /**
   * Performs a text search across customers.
   * Semantic search via pgvector has been deferred; using standard text search as the authoritative source.
   */
  static async searchCustomers(workspaceId: string, query: string, limit: number = 5) {
    return await db.customer.findMany({
      where: {
        workspaceId,
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { notes: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query } },
          { email: { contains: query, mode: 'insensitive' } }
        ]
      },
      take: limit
    })
  }
}
