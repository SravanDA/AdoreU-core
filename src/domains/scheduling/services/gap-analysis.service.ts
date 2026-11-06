import { db } from "@/lib/db"
import { startOfDay, addMinutes, isBefore } from "date-fns"
import { businessHoursService } from "@/platform/workspace/services/business-hours.service"

export interface CalendarGap {
  id: string
  staffId: string
  staffName: string
  startTime: Date
  endTime: Date
  durationMinutes: number
  revenueCost: number
}

export interface GapAnalysis {
  date: Date
  gaps: CalendarGap[]
  totalGapMinutes: number
  totalRevenueLost: number
  revenuePerMinute: number
  activeStaffCount: number
  utilizationPercent: number
}

export const gapAnalysisService = {
  async getGapAnalysis(workspaceId: string, date: Date): Promise<GapAnalysis> {
    const targetDate = startOfDay(date)
    
    // Get business hours
    const businessHours = await businessHoursService.getEffectiveHours(workspaceId, targetDate)
    if (!businessHours.isOpen) {
      return {
        date: targetDate,
        gaps: [],
        totalGapMinutes: 0,
        totalRevenueLost: 0,
        revenuePerMinute: 0,
        activeStaffCount: 0,
        utilizationPercent: 0
      }
    }

    const storeOpen = businessHoursService.timeStringToDate(targetDate, businessHours.openTime)
    const storeClose = businessHoursService.timeStringToDate(targetDate, businessHours.closeTime)

    // Get active staff working today
    const schedules = await db.staffSchedule.findMany({
      where: { workspaceId, date: targetDate, isOff: false },
      include: { staff: true }
    })

    if (schedules.length === 0) {
      return {
        date: targetDate,
        gaps: [],
        totalGapMinutes: 0,
        totalRevenueLost: 0,
        revenuePerMinute: 0,
        activeStaffCount: 0,
        utilizationPercent: 0
      }
    }

    // Get appointments
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId,
        startsAt: { gte: storeOpen, lt: storeClose },
        status: { notIn: ["cancelled", "no_show"] }
      },
      include: {
        primaryStaff: true,
        appointmentServices: { include: { staff: true } }
      }
    })

    // Base average revenue per minute
    const revenuePerMinute = 15
    const activeStaffCount = schedules.length

    const gaps: CalendarGap[] = []
    let totalGapMinutes = 0
    let totalAvailableMinutes = 0

    // Find gaps per staff
    for (const schedule of schedules) {
      const staffId = schedule.staffId
      const shiftStart = schedule.startsAt ? businessHoursService.timeStringToDate(targetDate, schedule.startsAt) : storeOpen
      const shiftEnd = schedule.endsAt ? businessHoursService.timeStringToDate(targetDate, schedule.endsAt) : storeClose
      
      const shiftDuration = (shiftEnd.getTime() - shiftStart.getTime()) / 60000
      if (shiftDuration <= 0) continue
      totalAvailableMinutes += shiftDuration

      const staffAppointments = appointments.filter(a => 
        a.primaryStaffId === staffId || 
        a.appointmentServices.some(as => as.staff.some(s => s.staffId === staffId))
      ).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())

      let currentTime = shiftStart

      for (const appt of staffAppointments) {
        const apptStart = new Date(appt.startsAt)
        const apptEnd = appt.endsAt ? new Date(appt.endsAt) : addMinutes(apptStart, appt.estimatedDurationMinutes || 60)

        // Find gap before appointment
        if (isBefore(currentTime, apptStart) && isBefore(currentTime, shiftEnd)) {
          const gapEnd = isBefore(apptStart, shiftEnd) ? apptStart : shiftEnd
          const gapDuration = (gapEnd.getTime() - currentTime.getTime()) / 60000
          
          if (gapDuration >= 15) { // Minimum 15 minute gap
            gaps.push({
              id: `gap-${staffId}-${currentTime.toISOString()}`,
              staffId,
              staffName: schedule.staff.fullName,
              startTime: currentTime,
              endTime: gapEnd,
              durationMinutes: gapDuration,
              revenueCost: Math.round(gapDuration * revenuePerMinute)
            })
            totalGapMinutes += gapDuration
          }
        }
        currentTime = new Date(Math.max(currentTime.getTime(), apptEnd.getTime()))
      }

      // Check gap after last appointment until end of shift
      if (isBefore(currentTime, shiftEnd)) {
        const gapDuration = (shiftEnd.getTime() - currentTime.getTime()) / 60000
        if (gapDuration >= 15) {
          gaps.push({
            id: `gap-${staffId}-${currentTime.toISOString()}`,
            staffId,
            staffName: schedule.staff.fullName,
            startTime: currentTime,
            endTime: shiftEnd,
            durationMinutes: gapDuration,
            revenueCost: Math.round(gapDuration * revenuePerMinute)
          })
          totalGapMinutes += gapDuration
        }
      }
    }

    const totalRevenueLost = Math.round(totalGapMinutes * revenuePerMinute)
    const utilizationPercent = totalAvailableMinutes > 0 
      ? Math.round(((totalAvailableMinutes - totalGapMinutes) / totalAvailableMinutes) * 100) 
      : 0

    return {
      date: targetDate,
      gaps,
      totalGapMinutes,
      totalRevenueLost,
      revenuePerMinute,
      activeStaffCount,
      utilizationPercent
    }
  }
}
