import { db } from "@/lib/db"

export class DemandForecastingService {
  /**
   * Generates a basic demand forecast for the next 7 days based on historical averages
   * for the same day of the week over the past 8 weeks.
   */
  static async forecastNext7Days(workspaceId: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const eightWeeksAgo = new Date(today)
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56)

    // Fetch all completed appointments in the last 8 weeks
    const pastAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: eightWeeksAgo, lt: today },
        status: 'completed'
      },
      select: {
        startsAt: true
      }
    })

    // Group by day of week
    const countsByDay = [0, 0, 0, 0, 0, 0, 0] // 0 = Sunday, 6 = Saturday
    pastAppointments.forEach(appt => {
      const day = appt.startsAt.getDay()
      countsByDay[day]++
    })

    // Average per day (over 8 weeks)
    const avgByDay = countsByDay.map(count => count / 8)

    // Generate forecast for next 7 days
    const forecast = []
    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(today)
      targetDate.setDate(today.getDate() + i)
      const dayOfWeek = targetDate.getDay()
      
      forecast.push({
        date: targetDate,
        dayOfWeek,
        expectedAppointments: Math.round(avgByDay[dayOfWeek]),
        confidenceScore: 75 // MVP fixed confidence
      })
    }

    return forecast
  }
}
