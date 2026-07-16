import { db } from '../../../lib/db'

export class ResourceUtilizationService {
  static async getUtilizationRates(workspaceId: string, dateFrom: Date, dateTo: Date) {
    const resources = await db.resource.findMany({
      where: { workspaceId },
      include: {
        appointments: {
          where: {
            startsAt: { gte: dateFrom },
            endsAt: { lte: dateTo },
            status: { in: ['completed', 'confirmed', 'checked_in'] }
          },
          select: {
            estimatedDurationMinutes: true,
            startsAt: true,
            endsAt: true
          }
        }
      }
    })

    // Baseline available hours (assuming 40 hrs a week = 160 hrs a month)
    // For a more accurate measure we would calculate the days between dateFrom and dateTo and multiply by 8 hours.
    const days = Math.max(1, Math.ceil((dateTo.getTime() - dateFrom.getTime()) / (1000 * 60 * 60 * 24)))
    const workingDays = Math.floor(days * (5 / 7)) // Approx working days
    const totalCapacityHours = workingDays * 8

    let bottleneckResource = null
    let idleResource = null
    let highestUtil = -1
    let lowestUtil = Infinity

    const calculatedResources = resources.map(resource => {
      const totalMinutes = resource.appointments.reduce((sum, apt) => {
        if (apt.estimatedDurationMinutes) return sum + apt.estimatedDurationMinutes
        // fallback to diff
        return sum + Math.round((apt.endsAt.getTime() - apt.startsAt.getTime()) / 60000)
      }, 0)

      const utilizedHours = totalMinutes / 60
      const utilizationPercentage = totalCapacityHours > 0 ? (utilizedHours / totalCapacityHours) * 100 : 0

      if (utilizationPercentage > highestUtil) {
        highestUtil = utilizationPercentage
        bottleneckResource = resource
      }
      if (utilizationPercentage < lowestUtil) {
        lowestUtil = utilizationPercentage
        idleResource = resource
      }

      return {
        id: resource.id,
        name: resource.name,
        type: resource.type,
        utilizedHours,
        utilizationPercentage
      }
    })

    // Sort descending by utilized hours
    calculatedResources.sort((a, b) => b.utilizedHours - a.utilizedHours)

    return {
      resources: calculatedResources,
      bottleneckResource: bottleneckResource ? { id: (bottleneckResource as any).id, name: (bottleneckResource as any).name } : null,
      idleResource: idleResource ? { id: (idleResource as any).id, name: (idleResource as any).name } : null
    }
  }
}
