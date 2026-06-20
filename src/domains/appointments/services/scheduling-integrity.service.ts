// AdoreU — Scheduling Integrity Engine
// Responsible for detecting and mitigating schedule conflicts (Staff overlap, block time).

import { db } from "@/lib/db"
import { addMinutes, roundToNearestMinutes, startOfDay, endOfDay, isAfter } from "date-fns"

export interface IntegrityValidationInput {
  workspaceId: string
  startsAt: Date
  endsAt: Date
  primaryStaffId?: string
  services: { serviceId: string; staffId: string }[]
  excludeAppointmentId?: string
}

export interface ConflictResolution {
  valid: boolean
  conflicts: {
    staffId: string
    staffName?: string
    message: string
  }[]
  suggestedSlots: Date[]
  availableStaff: {
    id: string
    fullName: string
  }[]
}

export const schedulingIntegrityService = {
  async validateChanges(input: IntegrityValidationInput): Promise<ConflictResolution> {
    const { workspaceId, startsAt, endsAt, primaryStaffId, services, excludeAppointmentId } = input

    const staffIdsToCheck = new Set<string>()
    if (primaryStaffId) staffIdsToCheck.add(primaryStaffId)
    services.forEach(s => {
      if (s.staffId) staffIdsToCheck.add(s.staffId)
    })

    const staffIds = Array.from(staffIdsToCheck)

    // No staff involved? Technically no staff conflict.
    if (staffIds.length === 0) {
      return { valid: true, conflicts: [], suggestedSlots: [], availableStaff: [] }
    }

    // 1. Find overlapping appointments for these staff members
    const orConditions: any[] = [
      { primaryStaffId: { in: staffIds } },
      { appointmentServices: { some: { staff: { some: { staffId: { in: staffIds } } } } } }
    ]

    const overlappingAppointments = await db.appointment.findMany({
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

    if (overlappingAppointments.length === 0) {
      return { valid: true, conflicts: [], suggestedSlots: [], availableStaff: [] }
    }

    // Map which staff has a conflict
    const conflicts = staffIds.map(id => {
      const conflictAppt = overlappingAppointments.find(a => 
        a.primaryStaffId === id || a.appointmentServices.some(as => as.staff.some(s => s.staffId === id))
      )
      if (!conflictAppt) return null
      
      const isBlock = conflictAppt.type === "blocked"
      return {
        staffId: id,
        message: isBlock ? "Staff is blocked or on break during this time." : "Staff is already booked during this time."
      }
    }).filter(Boolean) as { staffId: string; message: string }[]

    // Populate staff names for better messages
    const teamMembers = await db.teamMember.findMany({
      where: { id: { in: conflicts.map(c => c.staffId) } }
    })
    const conflictsWithNames = conflicts.map(c => {
      const tm = teamMembers.find(t => t.id === c.staffId)
      return {
        ...c,
        staffName: tm?.fullName,
        message: `${tm?.fullName || 'Staff'} is already booked from ${overlappingAppointments[0].startsAt.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})} to ${overlappingAppointments[0].endsAt.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})}.`
      }
    })

    // 2. Generate Suggested Slots (Next available for the SAME staff)
    const suggestedSlots = await this.findNextAvailableSlots(workspaceId, staffIds, startsAt, endsAt, excludeAppointmentId)

    // 3. Generate Available Staff (Different staff at the SAME time)
    const availableStaff = await this.findAvailableStaff(workspaceId, startsAt, endsAt, excludeAppointmentId)

    return {
      valid: false,
      conflicts: conflictsWithNames,
      suggestedSlots,
      availableStaff
    }
  },

  async findNextAvailableSlots(
    workspaceId: string, 
    staffIds: string[], 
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
      
      const orConditions = [
        { primaryStaffId: { in: staffIds } },
        { appointmentServices: { some: { staff: { some: { staffId: { in: staffIds } } } } } }
      ]

      const overlapping = await db.appointment.findFirst({
        where: {
          workspaceId,
          deletedAt: null,
          status: { in: ["booked", "confirmed", "checked_in", "in_service"] },
          startsAt: { lt: currentTestEnd },
          endsAt: { gt: currentTestStart },
          id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
          OR: orConditions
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
