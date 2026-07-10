import { db } from "@/lib/db"
import { ResourceWithAnalytics, ResourceHeatmapData, ResourceOpportunity, DisplayResourceType } from "../types/resource.types"
import { ResourceType } from "@prisma/client"
import { addDays, subDays, startOfDay, endOfDay, setHours, getHours, format } from "date-fns"

// Helper to map DB enum to Display Type (in a real app, this might be saved in metadata/description)
function determineDisplayType(dbType: ResourceType, name: string): DisplayResourceType {
  const n = name.toLowerCase()
  if (n.includes("suite")) return "suite"
  if (n.includes("chair")) return "chair"
  if (n.includes("laser")) return "laser_room"
  if (n.includes("wash")) return "wash_station"
  if (n.includes("nail")) return "nail_station"
  if (n.includes("consult")) return "consultation_room"
  if (dbType === "bed") return "bed"
  if (dbType === "equipment") return "equipment"
  if (dbType === "machine") return "machine"
  return "room"
}

export async function getResourceAnalytics(workspaceId: string): Promise<{
  resources: ResourceWithAnalytics[],
  opportunities: ResourceOpportunity[],
  heatmap: ResourceHeatmapData[]
}> {
  // 1. Fetch resources
  const resources = await db.resource.findMany({
    where: { workspaceId, status: { not: "inactive" } }
  })

  const now = new Date()
  const thirtyDaysAgo = subDays(now, 30)

  // 2. Fetch recent appointments with invoices
  const appointments = await db.appointment.findMany({
    where: { 
      workspaceId,
      startsAt: { gte: thirtyDaysAgo },
      status: { not: "cancelled" }
    },
    include: {
      invoices: {
        where: { status: "paid" },
        select: { totalAmount: true }
      }
    }
  })

  // 3. Process each resource
  const analytics: ResourceWithAnalytics[] = []
  const heatmap: ResourceHeatmapData[] = []
  const opportunities: ResourceOpportunity[] = []

  const availableHoursPerDay = 10 // e.g. 9am to 7pm
  const daysAnalyzed = 30
  const totalAvailableHours = availableHoursPerDay * daysAnalyzed

  for (const resource of resources) {
    const resourceApps = appointments.filter(a => a.resourceId === resource.id)
    
    // Revenue sum
    const revenue = resourceApps.reduce((sum, app) => {
      const appRev = app.invoices.reduce((s, inv) => s + Number(inv.totalAmount || 0), 0)
      return sum + appRev
    }, 0)

    // Hours used
    const hoursUsed = resourceApps.reduce((sum, app) => {
      return sum + (app.actualDurationMinutes || app.estimatedDurationMinutes || 60) / 60
    }, 0)

    const utilizationPct = Math.min(100, Math.round((hoursUsed / totalAvailableHours) * 100))
    const yieldScore = hoursUsed > 0 ? Math.round(revenue / totalAvailableHours) : 0
    const idleHours = totalAvailableHours - hoursUsed

    // Extract metadata from description if we saved it as JSON
    let capacity = 1
    let location = "Main Floor"
    let revenueTier = "Standard"
    
    try {
      if (resource.description && resource.description.startsWith("{")) {
        const meta = JSON.parse(resource.description)
        if (meta.capacity) capacity = meta.capacity
        if (meta.location) location = meta.location
        if (meta.revenueTier) revenueTier = meta.revenueTier
      }
    } catch (e) {
      // Not JSON
    }

    const displayType = determineDisplayType(resource.type, resource.name)

    const finalUtilPct = utilizationPct
    const finalRevenue = revenue
    const finalYield = yieldScore
    const isBottleneck = finalUtilPct > 85
    const isUnderutilized = finalUtilPct < 30

    analytics.push({
      id: resource.id,
      name: resource.name,
      type: resource.type,
      displayType,
      status: resource.status,
      capacity,
      location,
      revenueTier,
      description: resource.description,
      utilizationPct: finalUtilPct,
      revenueGenerated: finalRevenue,
      yieldScore: finalYield,
      idleHours: idleHours,
      appointmentCount: resourceApps.length,
      isBottleneck,
      isUnderutilized
    })

    // Generate Heatmap Data from real appointments
    const hourly: {hour: number, utilizationPct: number}[] = []
    for (let h = 9; h <= 20; h++) {
      const appsInHour = resourceApps.filter(a => a.startsAt.getHours() === h)
      const minutesUsed = appsInHour.reduce((sum, app) => sum + (app.actualDurationMinutes || app.estimatedDurationMinutes || 60), 0)
      const utilPct = Math.min(100, Math.round((minutesUsed / 60) * 100))
      hourly.push({
        hour: h,
        utilizationPct: utilPct
      })
    }

    const daily: {date: string, utilizationPct: number}[] = []
    for (let d = 6; d >= 0; d--) {
      const date = subDays(now, d)
      const appsOnDay = resourceApps.filter(a => a.startsAt.getDate() === date.getDate() && a.startsAt.getMonth() === date.getMonth() && a.startsAt.getFullYear() === date.getFullYear())
      const minutesUsed = appsOnDay.reduce((sum, app) => sum + (app.actualDurationMinutes || app.estimatedDurationMinutes || 60), 0)
      const totalDayMinutes = availableHoursPerDay * 60
      const utilPct = totalDayMinutes > 0 ? Math.min(100, Math.round((minutesUsed / totalDayMinutes) * 100)) : 0
      
      daily.push({
        date: format(date, "EEEE"),
        utilizationPct: utilPct
      })
    }

    heatmap.push({
      resourceId: resource.id,
      resourceName: resource.name,
      displayType,
      hourlyUtilization: hourly,
      dailyUtilization: daily,
      revenue: finalRevenue
    })

    // Generate Opportunities
    if (isBottleneck) {
      opportunities.push({
        id: `opp_btn_${resource.id}`,
        resourceId: resource.id,
        resourceName: resource.name,
        type: "bottleneck",
        title: `High Demand: ${resource.name}`,
        description: `Utilization is at ${finalUtilPct}%. Consider acquiring another ${displayType} to capture missed bookings.`,
        potentialRevenueGain: Math.round(finalRevenue * 0.4),
        cta: `Acquire ${displayType}`
      })
    } else if (isUnderutilized) {
      opportunities.push({
        id: `opp_und_${resource.id}`,
        resourceId: resource.id,
        resourceName: resource.name,
        type: "underutilized",
        title: `Idle Capacity: ${resource.name}`,
        description: `Used only ${finalUtilPct}% of the time. Repurpose or run a promotion.`,
        potentialRevenueGain: Math.round(finalRevenue * 1.5),
        cta: "Create Campaign"
      })
    }
  }

  // Sort opportunities by highest potential gain
  opportunities.sort((a, b) => b.potentialRevenueGain - a.potentialRevenueGain)

  return { resources: analytics, heatmap, opportunities }
}
