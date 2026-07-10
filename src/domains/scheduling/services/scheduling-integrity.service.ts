// AdoreU — Scheduling Integrity Engine
// Responsible for detecting and mitigating schedule conflicts (Staff overlap, block time).

import { db } from "@/lib/db"
import { PrismaClient, Prisma } from "@prisma/client"
import { addMinutes, roundToNearestMinutes, startOfDay, endOfDay, isAfter } from "date-fns"

export interface IntegrityValidationInput {
  workspaceId: string
  startsAt: Date
  endsAt: Date
  primaryStaffId?: string
  resourceId?: string
  services: { serviceId: string; staffId: string }[]
  excludeAppointmentId?: string
}

export interface ConflictResolution {
  valid: boolean
  conflicts: {
    staffId?: string
    staffName?: string
    resourceId?: string
    resourceName?: string
    message: string
  }[]
  suggestedSlots: Date[]
  availableStaff: {
    id: string
    fullName: string
  }[]
}

export const schedulingIntegrityService = {
  async validateChanges(input: IntegrityValidationInput, tx: any = db): Promise<ConflictResolution> {
    const { workspaceId, startsAt, endsAt, primaryStaffId, resourceId, services, excludeAppointmentId } = input

    const staffIdsToCheck = new Set<string>()
    if (primaryStaffId) staffIdsToCheck.add(primaryStaffId)
    services.forEach(s => {
      if (s.staffId) staffIdsToCheck.add(s.staffId)
    })

    const staffIds = Array.from(staffIdsToCheck)

    // Check Resource Constraint First
    const resourceConflicts: any[] = []
    if (resourceId) {
      const resourceOverlaps = await tx.appointment.findMany({
        where: {
          workspaceId,
          deletedAt: null,
          status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt },
          resourceId: resourceId,
          id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
        },
        include: { resource: true }
      })

      if (resourceOverlaps.length > 0) {
        resourceConflicts.push({
          resourceId: resourceId,
          resourceName: resourceOverlaps[0].resource?.name || "Requested Room/Resource",
          message: `${resourceOverlaps[0].resource?.name || 'Resource'} is already booked for an appointment from ${resourceOverlaps[0].startsAt.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})} to ${resourceOverlaps[0].endsAt?.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}.`
        })
      }
    }

    // No staff involved? Technically no staff conflict, but might have a resource conflict.
    if (staffIds.length === 0) {
      return { 
        valid: resourceConflicts.length === 0, 
        conflicts: resourceConflicts, 
        suggestedSlots: [], 
        availableStaff: [] 
      }
    }

    const teamMembers = await tx.teamMember.findMany({
      where: { id: { in: staffIds } }
    })

    // 1. Find overlapping appointments for these staff members
    const orConditions: any[] = [
      { primaryStaffId: { in: staffIds } },
      { appointmentServices: { some: { staff: { some: { staffId: { in: staffIds } } } } } }
    ]

    const overlappingAppointments = await tx.appointment.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
        id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
        OR: orConditions
      },
      include: {
        primaryStaff: true,
        appointmentServices: {
          include: { staff: { include: { staff: true } } }
        }
      }
    })

    const overlapConflicts = staffIds.map((id: string) => {
      const conflictAppt = overlappingAppointments.find((a: any) => 
        a.primaryStaffId === id || a.appointmentServices.some((as: any) => as.staff.some((s: any) => s.staffId === id))
      )
      if (!conflictAppt) return null
      
      const isBlock = conflictAppt.type === "blocked"
      return {
        staffId: id,
        message: isBlock ? "Staff is blocked or on break during this time." : "Staff is already booked during this time."
      }
    }).filter(Boolean) as { staffId: string; message: string }[]

    // Populate staff names for better messages
    const conflictsWithNames = overlapConflicts.map(c => {
      const tm = teamMembers.find((t: any) => t.id === c.staffId)
      return {
        ...c,
        staffName: tm?.fullName,
        message: `${tm?.fullName || 'Staff'} is already booked from ${overlappingAppointments[0]?.startsAt.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})} to ${overlappingAppointments[0]?.endsAt?.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}.`
      }
    })

    // 2. Capability Validation (StaffService)
    const capabilityConflicts: any[] = []
    const requestedStaffServices = services.filter(s => s.staffId && s.serviceId)
    if (requestedStaffServices.length > 0) {
      const staffServices = await tx.staffService.findMany({
        where: {
          workspaceId,
          OR: requestedStaffServices.map(s => ({ staffId: s.staffId, serviceId: s.serviceId }))
        },
        include: { service: true }
      })

      for (const req of requestedStaffServices) {
        const hasCapability = staffServices.some((ss: any) => ss.staffId === req.staffId && ss.serviceId === req.serviceId)
        if (!hasCapability) {
          const tm = teamMembers.find((t: any) => t.id === req.staffId)
          capabilityConflicts.push({
            staffId: req.staffId,
            staffName: tm?.fullName,
            message: `${tm?.fullName || 'Staff'} is not capable of performing this service.`
          })
        }
      }
    }

    // 3. Shift / Business Hours Validation
    const shiftConflicts: any[] = []
    
    const shiftStart = startOfDay(startsAt)
    const shiftEnd = endOfDay(startsAt)
    
    // Query precise Shifts first
    const shifts = await tx.shift.findMany({
      where: {
        workspaceId,
        teamMemberId: { in: staffIds },
        date: { gte: shiftStart, lt: shiftEnd }
      }
    })

    // Query StaffSchedules as fallback
    const staffSchedules = await tx.staffSchedule.findMany({
      where: {
        workspaceId,
        staffId: { in: staffIds },
        date: { gte: shiftStart, lt: shiftEnd }
      }
    })

    // Validate each staff
    for (const staffId of staffIds) {
      const tm = teamMembers.find((t: any) => t.id === staffId)
      const staffName = tm?.fullName || 'Staff'

      // Find shift first
      const staffShift = shifts.find((s: any) => s.teamMemberId === staffId)
      if (staffShift) {
        if (startsAt < staffShift.startTime || endsAt > staffShift.endTime) {
          shiftConflicts.push({
            staffId,
            staffName,
            message: `${staffName} is not scheduled to work during these hours on this shift.`
          })
        }
      } else {
        // Fallback to StaffSchedule
        const staffSchedule = staffSchedules.find((s: any) => s.staffId === staffId)
        if (!staffSchedule || staffSchedule.isOff || !staffSchedule.startsAt || !staffSchedule.endsAt) {
          shiftConflicts.push({
            staffId,
            staffName,
            message: `${staffName} is marked as off or has no schedule for this day.`
          })
        } else {
          // Parse HH:mm from startsAt / endsAt string bounds
          const [startHour, startMin] = staffSchedule.startsAt.split(':').map(Number)
          const [endHour, endMin] = staffSchedule.endsAt.split(':').map(Number)
          
          const scheduleStart = new Date(startsAt)
          scheduleStart.setHours(startHour, startMin, 0, 0)
          
          const scheduleEnd = new Date(startsAt)
          scheduleEnd.setHours(endHour, endMin, 0, 0)

          if (startsAt < scheduleStart || endsAt > scheduleEnd) {
            shiftConflicts.push({
              staffId,
              staffName,
              message: `${staffName} works from ${staffSchedule.startsAt} to ${staffSchedule.endsAt} on this day.`
            })
          }
        }
      }
    }

    // Combine all conflicts
    const finalConflicts = [...resourceConflicts, ...conflictsWithNames, ...capabilityConflicts, ...shiftConflicts]

    if (finalConflicts.length === 0) {
      return { valid: true, conflicts: [], suggestedSlots: [], availableStaff: [] }
    }

    // 4. Generate Suggested Slots (Next available for the SAME staff and resource)
    const suggestedSlots = await this.findNextAvailableSlots(workspaceId, staffIds, resourceId, startsAt, endsAt, excludeAppointmentId)

    // 3. Generate Available Staff (Different staff at the SAME time)
    const availableStaff = await this.findAvailableStaff(workspaceId, startsAt, endsAt, excludeAppointmentId)

    return {
      valid: false,
      conflicts: finalConflicts,
      suggestedSlots,
      availableStaff
    }
  },

  async findNextAvailableSlots(
    workspaceId: string, 
    staffIds: string[], 
    resourceId: string | undefined,
    originalStartsAt: Date, 
    originalEndsAt: Date, 
    excludeAppointmentId?: string
  ): Promise<Date[]> {
    const duration = originalEndsAt.getTime() - originalStartsAt.getTime()
    const slots: Date[] = []
    
    // Simplistic V1 slot finding: Start from 30 mins after original start, check in 30 min increments
    let currentTestStart = roundToNearestMinutes(addMinutes(originalStartsAt, 30), { nearestTo: 30, roundingMethod: 'ceil' })
    const eod = endOfDay(originalStartsAt)

    while (slots.length < 3 && isAfter(eod, currentTestStart)) {
      const currentTestEnd = new Date(currentTestStart.getTime() + duration)
      
      const orConditions: any[] = []
      if (staffIds.length > 0) {
        orConditions.push({ primaryStaffId: { in: staffIds } })
        orConditions.push({ appointmentServices: { some: { staff: { some: { staffId: { in: staffIds } } } } } })
      }
      if (resourceId) {
        orConditions.push({ resourceId: resourceId })
      }

      const overlapping = await db.appointment.findFirst({
        where: {
          workspaceId,
          deletedAt: null,
          status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
          startsAt: { lt: currentTestEnd },
          endsAt: { gt: currentTestStart },
          id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
          OR: orConditions.length > 0 ? orConditions : undefined
        }
      })

      if (!overlapping) {
        slots.push(new Date(currentTestStart))
      }
      
      currentTestStart = addMinutes(currentTestStart, 30)
    }

    return slots
  },

  async findAvailableStaff(
    workspaceId: string, 
    startsAt: Date, 
    endsAt: Date, 
    excludeAppointmentId?: string
  ): Promise<{id: string, fullName: string}[]> {
    // 1. Get all active staff
    const allStaff = await db.teamMember.findMany({
      where: { workspaceId, status: "active" }
    })

    const staffIds = allStaff.map(s => s.id)

    // 2. Find who is busy
    const busyAppts = await db.appointment.findMany({
      where: {
        workspaceId,
        deletedAt: null,
        status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
        id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
      },
      include: {
        appointmentServices: { include: { staff: true } }
      }
    })

    const busyStaffIds = new Set<string>()
    busyAppts.forEach(a => {
      if (a.primaryStaffId) busyStaffIds.add(a.primaryStaffId)
      a.appointmentServices.forEach(s => {
        s.staff.forEach(ss => busyStaffIds.add(ss.staffId))
      })
    })

    return allStaff.filter(s => !busyStaffIds.has(s.id)).map(s => ({
      id: s.id,
      fullName: s.fullName
    }))
  }
}
