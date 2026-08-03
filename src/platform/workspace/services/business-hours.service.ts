import { db } from "@/lib/db"
import { startOfDay, format } from "date-fns"

export const businessHoursService = {
  /**
   * Gets effective business hours for a workspace on a specific date.
   * Resolves in order:
   * 1. Holiday (closed)
   * 2. BusinessHoursOverride (specific date override)
   * 3. WorkingHour (day of week)
   * 4. Fallback (8am - 8pm)
   */
  async getEffectiveHours(workspaceId: string, date: Date) {
    const targetDate = startOfDay(date)
    const dayOfWeek = targetDate.getDay() // 0 = Sunday, 1 = Monday, etc.

    // 1. Check Holidays
    const holiday = await db.holiday.findFirst({
      where: {
        workspaceId,
        date: targetDate,
      }
    })
    
    if (holiday) {
      return { isOpen: false, openTime: "00:00", closeTime: "00:00", reason: holiday.name }
    }

    // 2. Check Overrides
    const override = await db.businessHoursOverride.findFirst({
      where: {
        workspaceId,
        date: targetDate,
      }
    })

    if (override) {
      const isClosed = override.opensAt === override.closesAt
      if (isClosed) {
        return { isOpen: false, openTime: "00:00", closeTime: "00:00", reason: "Special Closure" }
      }
      return { 
        isOpen: true, 
        openTime: override.opensAt || "08:00", 
        closeTime: override.closesAt || "20:00" 
      }
    }

    // 3. Check Standard Working Hours
    const workingHour = await db.workingHour.findFirst({
      where: {
        workspaceId,
        dayOfWeek,
      }
    })

    if (workingHour) {
      if (workingHour.isClosed) {
        return { isOpen: false, openTime: "00:00", closeTime: "00:00" }
      }
      return {
        isOpen: true,
        openTime: workingHour.opensAt || "08:00",
        closeTime: workingHour.closesAt || "20:00"
      }
    }

    // 4. Fallback
    return { isOpen: true, openTime: "08:00", closeTime: "20:00" }
  },
  
  /**
   * Convert 'HH:mm' string to Date on a specific target date
   */
  timeStringToDate(targetDate: Date, timeStr: string): Date {
    const [hours, minutes] = timeStr.split(':').map(Number)
    const d = new Date(targetDate)
    d.setHours(hours, minutes, 0, 0)
    return d
  },
  
  /**
   * Calculates the total number of minutes a workspace is regularly open per week
   */
  async getTotalWeeklyOpenMinutes(workspaceId: string): Promise<number> {
    const workingHours = await db.workingHour.findMany({
      where: { workspaceId }
    })
    
    if (workingHours.length === 0) {
      // Fallback: 7 days * 12 hours (8am-20pm) = 84 hours * 60 = 5040 minutes
      return 5040
    }
    
    let totalMinutes = 0
    for (const wh of workingHours) {
      if (wh.isClosed) continue
      const [openH, openM] = (wh.opensAt || "08:00").split(':').map(Number)
      const [closeH, closeM] = (wh.closesAt || "20:00").split(':').map(Number)
      
      const openMinutes = (openH * 60) + openM
      const closeMinutes = (closeH * 60) + closeM
      
      if (closeMinutes > openMinutes) {
        totalMinutes += (closeMinutes - openMinutes)
      }
    }
    
    return totalMinutes
  }
}
