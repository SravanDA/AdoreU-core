import { db } from "@/lib/db"
import { addDays, differenceInWeeks, differenceInDays } from "date-fns"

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

    const customerFirstName = lastApt.primaryStaff?.fullName ? "This customer" : "They" 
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
    // Search the exact recommendedDate, and the day after, to find up to 3 perfect gaps.
    let yieldSuggestions: { date: string, time: string, staffId: string, staffName: string }[] = []
    
    // Default duration is 60 minutes if we can't find service
    const targetDuration = primaryService?.durationMinutes || 60

    try {
      const { availabilityEngine } = await import("../../scheduling/services/availability.service")
      const day1Slots = await availabilityEngine.getAvailableSlots(workspaceId, recommendedDate, targetDuration)
      const day2Slots = await availabilityEngine.getAvailableSlots(workspaceId, addDays(recommendedDate, 1), targetDuration)

      const allSlots = [...day1Slots, ...day2Slots]
      
      for (const slot of allSlots) {
        if (yieldSuggestions.length >= 3) break;
        // Prefer the staff member they last saw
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
  }
}
