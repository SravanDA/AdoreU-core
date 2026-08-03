"use server"

import { db } from "@/lib/db"
import { ActionResult, ok, fail } from "@/lib/action-result"
import { appointmentService } from "./../services/appointment.service"
import { revalidatePath } from "next/cache"
import { startOfDay, endOfDay } from "date-fns"

export async function getTodayAppointmentsForCheckinAction(workspaceSlug: string) {
  try {
    const workspace = await db.workspace.findUnique({
      where: { slug: workspaceSlug },
      select: { id: true, name: true, logoUrl: true }
    })

    if (!workspace) return fail("Workspace not found")

    const todayStart = startOfDay(new Date())
    const todayEnd = endOfDay(new Date())

    const appointments = await db.appointment.findMany({
      where: {
        workspaceId: workspace.id,
        startsAt: {
          gte: todayStart,
          lte: todayEnd,
        },
        status: {
          in: ["booked", "pending_deposit", "confirmed"] // Only show appointments that haven't been checked in yet
        },
        type: {
          in: ["scheduled", "walk_in"]
        }
      },
      include: {
        customer: { select: { fullName: true } },
        appointmentServices: {
          include: {
            service: { select: { name: true } }
          },
          orderBy: { sortOrder: "asc" }
        }
      },
      orderBy: { startsAt: "asc" }
    })

    const data = appointments.map(apt => ({
      id: apt.id,
      firstName: apt.customer?.fullName?.split(" ")[0] || "Guest",
      startsAt: apt.startsAt,
      serviceName: apt.appointmentServices[0]?.service?.name || "Service"
    }))

    return ok({ workspace, appointments: data })
  } catch (e) {
    return fail(e)
  }
}

export async function selfCheckInAction(appointmentId: string) {
  try {
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      select: { workspaceId: true, status: true }
    })
    
    if (!appointment) return fail("Appointment not found")
    
    if (appointment.status === "checked_in" || appointment.status === "in_service" || appointment.status === "completed") {
      return ok({ alreadyCheckedIn: true })
    }

    const result = await appointmentService.checkIn(appointment.workspaceId, appointmentId, "self-checkin")
    
    revalidatePath("/calendar")
    revalidatePath("/today")
    
    return ok(result)
  } catch (e) {
    return fail(e)
  }
}
