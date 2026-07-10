import { db } from "@/lib/db"

export class MultiLocationIntelligenceService {
  /**
   * Compare performance metrics across multiple workspaces (locations)
   * owned by the same user/organization
   */
  static async benchmarkLocations(userId: string) {
    // Find all workspaces this user owns
    const memberships = await db.userWorkspaceMembership.findMany({
      where: { userId, role: { name: 'owner' } },
      include: { workspace: true }
    })

    const workspaces = memberships.map(m => m.workspace)
    if (workspaces.length <= 1) return { message: "Not enough locations for benchmarking." }

    const benchmarks = []

    for (const ws of workspaces) {
      // Get basic stats for each
      const activeCustomers = await db.customer.count({
        where: { workspaceId: ws.id, relationshipHealth: { in: ['healthy', 'active'] } }
      })

      const pastWeek = new Date()
      pastWeek.setDate(pastWeek.getDate() - 7)

      const recentAppointments = await db.appointment.count({
        where: { workspaceId: ws.id, startsAt: { gte: pastWeek } }
      })

      benchmarks.push({
        workspaceId: ws.id,
        name: ws.name,
        activeCustomers,
        weeklyAppointments: recentAppointments
      })
    }

    // Sort by performance
    benchmarks.sort((a, b) => b.weeklyAppointments - a.weeklyAppointments)

    return {
      topPerforming: benchmarks[0],
      needsAttention: benchmarks[benchmarks.length - 1],
      allLocations: benchmarks
    }
  }
}
