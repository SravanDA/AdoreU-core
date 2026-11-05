import { db } from "@/lib/db"
import { addDays, differenceInWeeks, differenceInDays, format } from "date-fns"

export interface CoachRecommendation {
  confidence: "high" | "medium" | "low"
  theme: "retention" | "rebooking" | "membership" | "package"
  contextSentence: string
  actionSentence: string
  recommendedDate?: string
  prefillServiceIds?: string[]
  prefillStaffId?: string
  yieldSuggestions?: { date: string, time: string, staffId: string, staffName: string }[]
}

export interface OverdueClientRecall {
  customerId: string
  customerName: string
  customerPhone: string | null
  avatarUrl: string | null
  lastVisitDate: string
  daysSinceLastVisit: number
  expectedCadenceDays: number
  daysOverdue: number
  lastServiceName: string
  preferredStaffName: string
  lifetimeValue: number
  recommendedAction: string
  whatsAppText: string
  whatsAppLink: string | null
}

export const rebookingService = {
  async getRebookingOpportunity(workspaceId: string, customerId: string): Promise<CoachRecommendation | null> {
    // Priority 1: Check if customer has a future appointment
    const futureApt = await db.appointment.findFirst({
      where: {
        workspaceId,
        customerId,
        status: { in: ["booked", "confirmed"] },
        startsAt: { gt: new Date() }
      },
      orderBy: { startsAt: "asc" }
    })

    if (futureApt) {
      return null // No rebooking recommendation needed if they already have one.
    }

    // Fetch last 10 completed appointments to calculate rhythm
    const history = await db.appointment.findMany({
      where: {
        workspaceId,
        customerId,
        status: "completed"
      },
      orderBy: { startsAt: "desc" },
      take: 10,
      include: {
        appointmentServices: {
          include: { service: true }
        },
        primaryStaff: true
      }
    })

    if (history.length === 0) {
      return null
    }

    const lastApt = history[0]
    
    // Calculate Visit Rhythm
    let rhythmWeeks: number | null = null
    if (history.length > 1) {
      let totalDays = 0
      let intervals = 0
      for (let i = 0; i < history.length - 1; i++) {
        const diff = differenceInDays(history[i].startsAt, history[i+1].startsAt)
        // Only count valid intervals (e.g. less than a year, greater than 1 day)
        if (diff > 1 && diff < 365) {
          totalDays += diff
          intervals++
        }
      }
      if (intervals > 0) {
        rhythmWeeks = Math.round(totalDays / intervals / 7)
      }
    }

    // Calculate Service Cadence Fallback
    let serviceWeeks = 0
    let primaryService = null
    const serviceIds: string[] = []

    for (const as of lastApt.appointmentServices) {
      serviceIds.push(as.serviceId)
      if (as.service.recommendedRebookWeeks && as.service.recommendedRebookWeeks > serviceWeeks) {
        serviceWeeks = as.service.recommendedRebookWeeks
        primaryService = as.service
      }
    }
    if (!primaryService && lastApt.appointmentServices.length > 0) {
      primaryService = lastApt.appointmentServices[0].service
    }

    const targetWeeks = rhythmWeeks || serviceWeeks || 6 // 6 weeks absolute fallback
    const recommendedDate = addDays(lastApt.startsAt, targetWeeks * 7)
    const weeksSince = differenceInWeeks(new Date(), lastApt.startsAt)

    const staffName = lastApt.primaryStaff?.fullName ? lastApt.primaryStaff.fullName.split(' ')[0] : "a professional"

    let context = ""
    let action = ""
    let confidence: "high" | "medium" | "low" = "medium"

    if (rhythmWeeks) {
      context = `Usually visits every ${rhythmWeeks} weeks. Last visit was ${weeksSince} weeks ago.`
    } else if (primaryService) {
      context = `Last ${primaryService.name} was ${weeksSince} weeks ago.`
    } else {
      context = `Last visit was ${weeksSince} weeks ago.`
    }

    if (weeksSince >= targetWeeks + 2) {
      confidence = "high"
      action = `Overdue. Recommend booking follow-up with ${staffName}.`
    } else if (weeksSince >= targetWeeks) {
      confidence = "high"
      action = `Due for next visit. Suggest scheduling with ${staffName}.`
    } else {
      action = `Recommend scheduling with ${staffName} for ${recommendedDate.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}.`
    }

    // Yield Management / Gap-Time Discovery
    let yieldSuggestions: { date: string, time: string, staffId: string, staffName: string }[] = []
    const targetDuration = primaryService?.durationMinutes || 60

    try {
      const { availabilityEngine } = await import("../../scheduling/services/availability.service")
      const day1Slots = await availabilityEngine.getAvailableSlots(workspaceId, recommendedDate, targetDuration)
      const day2Slots = await availabilityEngine.getAvailableSlots(workspaceId, addDays(recommendedDate, 1), targetDuration)

      const allSlots = [...day1Slots, ...day2Slots]
      
      for (const slot of allSlots) {
        if (yieldSuggestions.length >= 3) break;
        let selectedOption = slot.staffOptions.find((o: any) => o.staffId === lastApt.primaryStaffId)
        if (!selectedOption && slot.staffOptions.length > 0) {
          selectedOption = slot.staffOptions[0]
        }
        
        if (selectedOption) {
          yieldSuggestions.push({
            date: slot.time.toISOString(),
            time: slot.time.toISOString(),
            staffId: selectedOption.staffId,
            staffName: selectedOption.staffName
          })
        }
      }
    } catch (e) {
      console.warn("[RebookingService] Gap-time yield management failed", e)
    }

    return {
      confidence,
      theme: "rebooking",
      contextSentence: context,
      actionSentence: action,
      recommendedDate: recommendedDate.toISOString(),
      prefillServiceIds: serviceIds,
      prefillStaffId: lastApt.primaryStaffId,
      yieldSuggestions
    }
  },

  /**
   * Identifies all clients whose repeat visit interval has passed without a future booking.
   * Generates zero-cost 1-click WhatsApp winback messages.
   */
  async listOverdueRecallClients(workspaceId: string, minDaysOverdue: number = 7): Promise<OverdueClientRecall[]> {
    const workspace = await db.workspace.findUnique({
      where: { id: workspaceId },
      select: { name: true, slug: true }
    })

    const salonName = workspace?.name || "our salon"
    const bookingSlug = workspace?.slug || "salon"

    // Fetch all customers with their appointments
    const customers = await db.customer.findMany({
      where: { workspaceId, deletedAt: null },
      include: {
        appointments: {
          orderBy: { startsAt: "desc" },
          take: 5,
          include: {
            appointmentServices: {
              include: { service: true }
            },
            primaryStaff: true
          }
        }
      }
    })

    const now = new Date()
    const recallList: OverdueClientRecall[] = []

    for (const customer of customers) {
      if (!customer.appointments || customer.appointments.length === 0) continue

      // 1. Check if customer has any upcoming appointment
      const hasFutureAppt = customer.appointments.some(
        a => ["booked", "confirmed"].includes(a.status) && new Date(a.startsAt) > now
      )
      if (hasFutureAppt) continue

      // 2. Get most recent completed appointment
      const lastCompleted = customer.appointments.find(a => a.status === "completed")
      if (!lastCompleted) continue

      const daysSince = differenceInDays(now, new Date(lastCompleted.startsAt))

      // Determine expected cadence (from service config or default to 30 days)
      let expectedCadence = 30
      let lastServiceName = "Self-Care Service"
      if (lastCompleted.appointmentServices.length > 0) {
        const svc = lastCompleted.appointmentServices[0].service
        lastServiceName = svc.name
        if (svc.recommendedRebookWeeks) {
          expectedCadence = svc.recommendedRebookWeeks * 7
        }
      }

      const daysOverdue = daysSince - expectedCadence
      if (daysOverdue < minDaysOverdue) continue

      const staffName = lastCompleted.primaryStaff?.fullName || "our team"
      const firstName = customer.fullName.split(" ")[0] || "Guest"
      const weeksAgo = Math.round(daysSince / 7)

      // Personalized Zero-Cost WhatsApp Message
      const message = `Hi ${firstName}! ✨ It has been ${weeksAgo} weeks since your last ${lastServiceName} with ${staffName} at ${salonName}. We would love to pamper you again!\n\nTap here to book your next session: https://adoreu.app/booking/${bookingSlug}`
      
      let whatsAppLink: string | null = null
      if (customer.phone) {
        const cleanPhone = customer.phone.replace(/\D/g, "")
        whatsAppLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      }

      recallList.push({
        customerId: customer.id,
        customerName: customer.fullName,
        customerPhone: customer.phone,
        avatarUrl: customer.avatarUrl,
        lastVisitDate: lastCompleted.startsAt.toISOString(),
        daysSinceLastVisit: daysSince,
        expectedCadenceDays: expectedCadence,
        daysOverdue,
        lastServiceName,
        preferredStaffName: staffName,
        lifetimeValue: Number(customer.lifetimeValue || 0),
        recommendedAction: `Overdue by ${daysOverdue} days. Send 1-click WhatsApp recall.`,
        whatsAppText: message,
        whatsAppLink
      })
    }

    // Sort by most at-risk (highest LTV and most overdue first)
    return recallList.sort((a, b) => b.lifetimeValue - a.lifetimeValue || b.daysOverdue - a.daysOverdue)
  }
}
