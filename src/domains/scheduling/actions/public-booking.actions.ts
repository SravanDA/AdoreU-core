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
          where: { status: "active" }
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
        categories,
        staff: workspace.teamMembers.map(m => ({ id: m.id, name: m.fullName }))
      }
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

export async function createPublicAppointmentAction(input: {
  workspaceId: string
  serviceId: string
  staffId: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  timezoneOffset?: number // Client's timezone offset in minutes
  customerName: string
  customerEmail: string
  customerPhone: string
}) {
  try {
    // 1. Resolve or Create Customer
    let customer = await db.customer.findFirst({
      where: {
        workspaceId: input.workspaceId,
        email: input.customerEmail
      }
    })

    if (!customer) {
      customer = await db.customer.create({
        data: {
          workspaceId: input.workspaceId,
          fullName: input.customerName,
          email: input.customerEmail,
          phone: input.customerPhone,
          source: "online",
          status: "active",
          relationshipHealth: "healthy"
        }
      })
    }

    // 2. Fetch Service
    const service = await db.service.findUnique({ where: { id: input.serviceId } })
    if (!service) throw new Error("Service not found")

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
    const end = new Date(start.getTime() + service.durationMinutes * 60000)

    // 4. Create Appointment
    const appointment = await db.appointment.create({
      data: {
        workspaceId: input.workspaceId,
        customerId: customer.id,
        primaryStaffId: input.staffId,
        type: AppointmentType.scheduled,
        status: "booked",
        startsAt: start,
        endsAt: end,
        estimatedDurationMinutes: service.durationMinutes,
        createdBy: "system_public",
        appointmentServices: {
          create: [{
            workspaceId: input.workspaceId,
            serviceId: service.id,
            durationMinutes: service.durationMinutes,
            price: service.price,
            staff: {
              create: [{
                staffId: input.staffId
              }]
            }
          }]
        }
      }
    })

    // 5. Fire Domain Event
    await TimelineStreamService.appendEvent({
      type: "customer.booked",
      entityId: appointment.id,
      entityType: "appointment",
      severity: "positive",
      title: "Online Booking Confirmed",
      description: `${customer.fullName} booked ${service.name} online.`,
      metadata: { source: "online" },
      isRelationshipMoment: true,
      workspaceId: input.workspaceId,
    })

    return { success: true, data: { appointmentId: appointment.id } }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}
