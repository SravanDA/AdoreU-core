import { db } from "@/lib/db"
import { addMinutes, isBefore, isAfter, startOfDay, endOfDay } from "date-fns"
import { businessHoursService } from "@/platform/workspace/services/business-hours.service"

export const availabilityEngine = {
  /**
   * Calculates real-time available slots for a given service duration on a specific date.
   * Checks StaffSchedules + Appointments to find true gaps.
   */
  async getAvailableSlots(workspaceId: string, date: Date, durationMinutes: number) {
    const targetDate = startOfDay(date)
    
    const businessHours = await businessHoursService.getEffectiveHours(workspaceId, targetDate)
    
    if (!businessHours.isOpen) return []

    const storeOpen = businessHoursService.timeStringToDate(targetDate, businessHours.openTime)
    const storeClose = businessHoursService.timeStringToDate(targetDate, businessHours.closeTime)

    // 1. Get staff working today
    const schedules = await db.staffSchedule.findMany({
      where: {
        workspaceId,
        date: targetDate,
        isOff: false
      },
      include: { staff: true }
    })

    if (schedules.length === 0) return []

    // 2. Get all appointments for these staff on this date
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: storeOpen, lt: storeClose },
        status: { notIn: ["cancelled", "no_show"] }
      },
      include: {
        primaryStaff: true,
        appointmentServices: {
          include: { staff: true }
        }
      }
    })

    // 3. Find gaps for each staff member
    const allSlots: { time: Date; staffId: string; staffName: string }[] = []

    for (const schedule of schedules) {
      const staffId = schedule.staffId
      const staffAppointments = appointments.filter(a => 
        a.primaryStaffId === staffId || 
        a.appointmentServices.some(as => as.staff.some(s => s.staffId === staffId))
      )

      // Sort appointments by start time
      staffAppointments.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())

      let currentTime = new Date(storeOpen)
      
      // Determine staff shift limits
      const shiftStart = schedule.startsAt ? (() => { const d = new Date(targetDate); const [h,m] = schedule.startsAt.split(':'); d.setHours(parseInt(h), parseInt(m), 0, 0); return d; })() : storeOpen;
      const shiftEnd = schedule.endsAt ? (() => { const d = new Date(targetDate); const [h,m] = schedule.endsAt.split(':'); d.setHours(parseInt(h), parseInt(m), 0, 0); return d; })() : storeClose;

      currentTime = new Date(Math.max(currentTime.getTime(), shiftStart.getTime()))

      for (const appt of staffAppointments) {
        const apptStart = new Date(appt.startsAt)
        const apptEnd = appt.endsAt ? new Date(appt.endsAt) : addMinutes(apptStart, appt.estimatedDurationMinutes || 60)

        // Find gap before this appointment
        while (isBefore(addMinutes(currentTime, durationMinutes), apptStart) && isBefore(addMinutes(currentTime, durationMinutes), shiftEnd)) {
          allSlots.push({ time: new Date(currentTime), staffId, staffName: schedule.staff.fullName })
          currentTime = addMinutes(currentTime, 15) // 15 min increments
        }

        currentTime = new Date(Math.max(currentTime.getTime(), apptEnd.getTime()))
      }

      // Check gap after last appointment until end of shift
      while (isBefore(addMinutes(currentTime, durationMinutes), shiftEnd)) {
        allSlots.push({ time: new Date(currentTime), staffId, staffName: schedule.staff.fullName })
        currentTime = addMinutes(currentTime, 15)
      }
    }

    // Sort all slots chronologically
    allSlots.sort((a, b) => a.time.getTime() - b.time.getTime())

    // Group by time for clean UI presentation
    const groupedSlots = allSlots.reduce((acc, slot) => {
      const timeStr = slot.time.toISOString()
      if (!acc[timeStr]) acc[timeStr] = []
      acc[timeStr].push(slot)
      return acc
    }, {} as Record<string, typeof allSlots>)

    return Object.entries(groupedSlots).map(([time, staffOptions]) => ({
      time: new Date(time),
      staffOptions
    }))
  }
}
