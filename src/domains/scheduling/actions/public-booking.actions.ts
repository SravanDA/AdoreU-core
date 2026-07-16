"use server"

import { ActionResult, ok, fail } from "@/lib/action-result"

import { db } from "@/lib/db"
import { TimelineStreamService } from "@/domains/guest/timeline/services/timeline-stream.service"
import { AppointmentType } from "@prisma/client"

export async function getPublicWorkspaceDetailsAction(slug: string) {
  try {
    const workspace = await db.workspace.findUnique({
      where: { slug },
      include: {
        services: {
          include: { category: true }
        },
        teamMembers: {
          where: { status: "active", isBookable: true }
        }
      }
    })

    if (!workspace) return { success: false, error: "Workspace not found" }

    // Group services by category
    const categories: Record<string, any[]> = {}
    for (const service of workspace.services) {
      const catName = service.category?.name || "Other"
      if (!categories[catName]) categories[catName] = []
      categories[catName].push({
        id: service.id,
        name: service.name,
        price: Number(service.price),
        duration: service.durationMinutes
      })
    }

    return { 
      success: true, 
      data: {
        workspaceId: workspace.id,
        name: workspace.name,
        currency: workspace.currency || "USD",
        categories,
        staff: workspace.teamMembers.map(m => ({ 
          id: m.id, 
          name: m.fullName,
          avatarUrl: m.avatarUrl || null,
          specialization: m.specialization || null,
          color: m.bookingColor || null,
        }))
      }
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

/**
 * Fetches real-time available slots for a specific staff member on a given date.
 * Uses WorkingHour (weekly template) as the base schedule, then subtracts existing appointments.
 * Falls back to StaffSchedule overrides if they exist for the date.
 */
export async function getAvailableSlotsAction(input: {
  workspaceId: string
  staffId: string
  date: string // YYYY-MM-DD
  totalDurationMinutes: number
}) {
  try {
    const dateObj = new Date(input.date + "T00:00:00")
    const dayOfWeek = dateObj.getDay() // 0=Sun, 1=Mon, ..., 6=Sat

    // 1. Check for a specific StaffSchedule override for this date
    const scheduleOverride = await db.staffSchedule.findUnique({
      where: {
        workspaceId_staffId_date: {
          workspaceId: input.workspaceId,
          staffId: input.staffId,
          date: dateObj,
        }
      }
    })

    let shiftStart: string
    let shiftEnd: string

    if (scheduleOverride) {
      // Staff has a specific schedule for this date
      if (scheduleOverride.isOff) return { success: true, data: [] as string[] }
      shiftStart = scheduleOverride.startsAt || "09:00"
      shiftEnd = scheduleOverride.endsAt || "18:00"
    } else {
      // Fall back to workspace WorkingHour template
      const workingHour = await db.workingHour.findUnique({
        where: {
          workspaceId_dayOfWeek: {
            workspaceId: input.workspaceId,
            dayOfWeek,
          }
        }
      })

      if (!workingHour || workingHour.isClosed) {
        return { success: true, data: [] as string[] }
      }

      shiftStart = workingHour.opensAt
      shiftEnd = workingHour.closesAt
    }

    // 2. Parse shift times into Date objects
    const [startH, startM] = shiftStart.split(":").map(Number)
    const [endH, endM] = shiftEnd.split(":").map(Number)
    const shiftStartDate = new Date(dateObj)
    shiftStartDate.setHours(startH, startM, 0, 0)
    const shiftEndDate = new Date(dateObj)
    shiftEndDate.setHours(endH, endM, 0, 0)

    // 3. Get existing appointments for this staff on this date
    const appointments = await db.appointment.findMany({
      where: {
        workspaceId: input.workspaceId,
        primaryStaffId: input.staffId,
        startsAt: { gte: shiftStartDate, lt: shiftEndDate },
        status: { notIn: ["cancelled", "no_show"] },
        deletedAt: null,
      },
      orderBy: { startsAt: "asc" },
    })

    // 4. Build occupied ranges
    const occupied = appointments.map(a => ({
      start: new Date(a.startsAt).getTime(),
      end: (a.endsAt ? new Date(a.endsAt) : new Date(new Date(a.startsAt).getTime() + (a.estimatedDurationMinutes || 60) * 60000)).getTime(),
    }))

    // 5. Generate 15-min slots, skipping occupied
    const durationMs = input.totalDurationMinutes * 60000
    const slots: string[] = []
    const now = Date.now()

    let cursor = shiftStartDate.getTime()
    const end = shiftEndDate.getTime()

    while (cursor + durationMs <= end) {
      const slotEnd = cursor + durationMs

      // Skip past slots for today
      if (cursor < now) {
        cursor += 15 * 60000
        continue
      }

      // Check if this slot overlaps any appointment
      const overlaps = occupied.some(o => cursor < o.end && slotEnd > o.start)

      if (!overlaps) {
        const h = new Date(cursor).getHours().toString().padStart(2, "0")
        const m = new Date(cursor).getMinutes().toString().padStart(2, "0")
        slots.push(`${h}:${m}`)
      }

      cursor += 15 * 60000
    }

    return { success: true, data: slots }
  } catch (e: any) {
    return { success: false, error: e.message, data: [] as string[] }
  }
}

export async function createPublicAppointmentAction(input: {
  workspaceId: string
  serviceIds: string[]
  staffId: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  timezoneOffset?: number // Client's timezone offset in minutes
  customerName: string
  customerPhone: string
  notes?: string
}) {
  try {
    // 1. Resolve or Create Customer
    let customer = input.customerPhone
      ? await db.customer.findFirst({
          where: { workspaceId: input.workspaceId, phone: input.customerPhone }
        })
      : null

    if (!customer) {
      customer = await db.customer.create({
        data: {
          workspaceId: input.workspaceId,
          fullName: input.customerName,
          phone: input.customerPhone,
          source: "online",
          status: "active",
          relationshipHealth: "healthy"
        }
      })
    }

    // 2. Fetch all services
    const services = await db.service.findMany({
      where: { id: { in: input.serviceIds } }
    })
    if (services.length === 0) throw new Error("No valid services found")

    const totalDuration = services.reduce((sum, s) => sum + s.durationMinutes, 0)

    // 3. Compute times
    let start: Date
    if (input.timezoneOffset !== undefined) {
      const [year, month, day] = input.date.split("-").map(Number)
      const [hour, min] = input.time.split(":").map(Number)
      const utcDate = new Date(Date.UTC(year, month - 1, day, hour, min, 0))
      start = new Date(utcDate.getTime() + input.timezoneOffset * 60000)
    } else {
      start = new Date(`${input.date}T${input.time}:00`)
    }
    const end = new Date(start.getTime() + totalDuration * 60000)

    // 4. Create Appointment with all services
    const appointment = await db.appointment.create({
      data: {
        workspaceId: input.workspaceId,
        customerId: customer.id,
        primaryStaffId: input.staffId,
        type: AppointmentType.scheduled,
        status: "booked",
        startsAt: start,
        endsAt: end,
        estimatedDurationMinutes: totalDuration,
        notes: input.notes || null,
        source: "online",
        createdBy: "system_public",
        appointmentServices: {
          create: services.map((service, i) => ({
            workspaceId: input.workspaceId,
            serviceId: service.id,
            durationMinutes: service.durationMinutes,
            price: service.price,
            sortOrder: i,
            staff: {
              create: [{ staffId: input.staffId }]
            }
          }))
        }
      }
    })

    // 5. Fire Domain Event
    const serviceNames = services.map(s => s.name).join(", ")
    await TimelineStreamService.appendEvent({
      type: "customer.booked",
      entityId: appointment.id,
      entityType: "appointment",
      severity: "positive",
      title: "Online Booking Confirmed",
      description: `${customer.fullName} booked ${serviceNames} online.`,
      metadata: { source: "online", serviceCount: services.length },
      isRelationshipMoment: true,
      workspaceId: input.workspaceId,
    })

    return { success: true, data: { appointmentId: appointment.id } }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}
