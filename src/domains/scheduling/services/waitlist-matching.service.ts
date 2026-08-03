import { db } from "@/lib/db"

export class WaitlistMatchingService {
  /**
   * Finds matching waitlist entries for a newly opened time slot.
   * Ranks them based on client value, waiting duration, and preferences.
   */
  static async findMatchesForSlot(workspaceId: string, slot: { date: Date, time: string, staffId: string, serviceId?: string }) {
    // 1. Get all waiting entries for this workspace
    const entries = await db.waitlistEntry.findMany({
      where: {
        workspaceId,
        status: "waiting"
      },
      include: {
        customer: true,
        service: true,
        staff: true
      }
    })

    const scoredMatches = []

    for (const entry of entries) {
      let score = 0
      const matchDetails = []

      // Hard filters
      if (entry.preferredDate) {
        const prefDate = new Date(entry.preferredDate).toDateString()
        if (prefDate !== slot.date.toDateString()) continue
      }

      if (entry.staffId && entry.staffId !== slot.staffId) {
        // Required specific staff and it didn't match
        continue
      }
      
      if (entry.serviceId && slot.serviceId && entry.serviceId !== slot.serviceId) {
        // Required specific service and it didn't match
        continue
      }

      // Soft scoring
      // 1. Exact Staff Match (+30)
      if (entry.staffId === slot.staffId) {
        score += 30
        matchDetails.push("Preferred Stylist Match")
      } else if (!entry.staffId) {
        score += 10
        matchDetails.push("Flexible on Stylist")
      }

      // 2. Exact Service Match (+30)
      if (entry.serviceId === slot.serviceId) {
        score += 30
      } else if (!entry.serviceId) {
        score += 15
        matchDetails.push("Flexible on Service")
      }

      // 3. Time Match (+20)
      const slotHour = parseInt(slot.time.split(":")[0], 10)
      let timeMatch = false
      if (entry.preferredTime === "morning" && slotHour < 12) timeMatch = true
      if (entry.preferredTime === "afternoon" && slotHour >= 12 && slotHour < 17) timeMatch = true
      if (entry.preferredTime === "evening" && slotHour >= 17) timeMatch = true
      if (entry.preferredTime === slot.time) timeMatch = true
      
      if (timeMatch) {
        score += 20
        matchDetails.push("Preferred Time Match")
      } else if (!entry.preferredTime) {
        score += 10
        matchDetails.push("Flexible on Time")
      }

      // 4. Wait duration (+1 per day waiting, up to 20)
      const daysWaiting = Math.floor((Date.now() - entry.createdAt.getTime()) / (1000 * 60 * 60 * 24))
      score += Math.min(daysWaiting, 20)

      // 5. Client Value (Prototype: random VIP boost)
      // In production, we'd query the Intelligence domain for LTV / Churn risk
      const isVIP = entry.customer?.lifetimeValue && Number(entry.customer.lifetimeValue) > 1000
      if (isVIP) {
        score += 50
        matchDetails.push("VIP Client Priority")
      }

      scoredMatches.push({
        entry,
        score,
        matchDetails
      })
    }

    // Sort by score descending
    return scoredMatches.sort((a, b) => b.score - a.score)
  }
}
