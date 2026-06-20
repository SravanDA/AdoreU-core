import { db } from "@/lib/db"
import { differenceInDays, addDays } from "date-fns"

export interface RebookPrediction {
  serviceId: string
  serviceName: string
  predictedDate: Date
  confidence: "high" | "medium" | "low"
  reasoning: string
}

export const rebookPredictionService = {
  /**
   * Predicts the next booking date for a customer based on their completed appointment history.
   * If an appointmentId is provided, it predicts specifically for the services in that appointment.
   */
  async predictNextBooking(workspaceId: string, customerId: string, currentAppointmentId?: string): Promise<RebookPrediction[]> {
    // 1. Fetch completed appointments for this customer
    const history = await db.appointment.findMany({
      where: {
        workspaceId,
        customerId,
        status: "completed",
        deletedAt: null
      },
      orderBy: { startsAt: "desc" },
      include: {
        appointmentServices: {
          include: {
            service: { select: { id: true, name: true, categoryId: true } }
          }
        }
      }
    })

    if (history.length === 0) {
      return [] // Cannot predict without history or defaults
    }

    // 2. Identify the target services to predict for
    let targetServices = new Map<string, { id: string; name: string; categoryId: string | null }>()
    
    if (currentAppointmentId) {
      const current = await db.appointment.findUnique({
        where: { id: currentAppointmentId },
        include: { appointmentServices: { include: { service: true } } }
      })
      if (current) {
        current.appointmentServices.forEach(as => {
          targetServices.set(as.serviceId, { id: as.serviceId, name: as.service.name, categoryId: as.service.categoryId })
        })
      }
    } else {
      // If no specific appointment, predict for the services in their most recent appointment
      const mostRecent = history[0]
      mostRecent.appointmentServices.forEach(as => {
        targetServices.set(as.serviceId, { id: as.serviceId, name: as.service.name, categoryId: as.service.categoryId })
      })
    }

    const predictions: RebookPrediction[] = []
    const today = new Date()

    // Default intervals by typical category name heuristics (in days)
    // In a real system, these would be configured on the ServiceCategory model
    const DEFAULT_INTERVALS: Record<string, number> = {
      "haircut": 28, // 4 weeks
      "color": 42,   // 6 weeks
      "laser": 28,   // 4 weeks
      "facial": 30,  // 1 month
      "massage": 30  // 1 month
    }

    // 3. Calculate frequency per service
    for (const [serviceId, service] of targetServices.entries()) {
      // Find all past appointments that included this service
      const pastDates = history
        .filter(appt => appt.appointmentServices.some(as => as.serviceId === serviceId))
        .map(appt => appt.startsAt)
        .sort((a, b) => b.getTime() - a.getTime()) // Descending

      let predictedDays = 30 // Fallback default
      let confidence: "high" | "medium" | "low" = "low"
      let reasoning = ""

      if (pastDates.length >= 2) {
        // Calculate average days between these appointments
        const intervals = []
        for (let i = 0; i < pastDates.length - 1; i++) {
          intervals.push(differenceInDays(pastDates[i], pastDates[i+1]))
        }
        
        const avgInterval = Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length)
        predictedDays = avgInterval
        
        if (intervals.length >= 3) {
          confidence = "high"
          reasoning = `Based on their exact frequency of ${avgInterval} days over ${intervals.length} past visits.`
        } else {
          confidence = "medium"
          reasoning = `Based on the gap between their last 2 visits.`
        }
      } else {
        // Try to guess from category heuristics
        const categoryMatch = Object.entries(DEFAULT_INTERVALS).find(([key]) => 
          service.name.toLowerCase().includes(key)
        )
        
        if (categoryMatch) {
          predictedDays = categoryMatch[1]
          reasoning = `Based on standard ${categoryMatch[0]} frequency.`
        } else {
          reasoning = `Default industry frequency.`
        }
      }

      // Calculate the date from their last visit for this service
      const lastVisitDate = pastDates.length > 0 ? pastDates[0] : today
      const predictedDate = addDays(lastVisitDate, predictedDays)

      predictions.push({
        serviceId,
        serviceName: service.name,
        predictedDate,
        confidence,
        reasoning
      })
    }

    return predictions
  }
}
