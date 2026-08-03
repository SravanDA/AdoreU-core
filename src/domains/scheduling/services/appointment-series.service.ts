import { db } from "@/lib/db"
import { addWeeks, addMonths } from "date-fns"
import { appointmentService } from "./appointment.service"
import type { BookAppointmentInput } from "../types/appointment.types"

export type SeriesFrequency = "weekly" | "biweekly" | "monthly"

export const appointmentSeriesService = {
  /**
   * Creates a series of appointments
   */
  async createSeries(
    workspaceId: string,
    input: BookAppointmentInput,
    frequency: SeriesFrequency,
    recurrenceCount: number,
    performedBy: string,
    overrideConflict: boolean = false
  ) {
    if (recurrenceCount < 1) throw new Error("Recurrence count must be at least 1")

    // 1. Create the series record
    const series = await db.appointmentSeries.create({
      data: {
        workspaceId,
        customerId: input.customerId,
        frequency,
        recurrenceCount,
      }
    })

    // 2. Generate dates
    const dates: Date[] = []
    let currentStart = new Date(input.startsAt)
    for (let i = 0; i < recurrenceCount; i++) {
      dates.push(new Date(currentStart))
      if (frequency === "weekly") {
        currentStart = addWeeks(currentStart, 1)
      } else if (frequency === "biweekly") {
        currentStart = addWeeks(currentStart, 2)
      } else if (frequency === "monthly") {
        currentStart = addMonths(currentStart, 1)
      }
    }

    // 3. Book each appointment
    const createdAppointments = []
    for (const date of dates) {
      const appointmentInput: BookAppointmentInput = {
        ...input,
        startsAt: date,
        seriesId: series.id,
      }
      try {
        const appointment = await appointmentService.book(workspaceId, appointmentInput, performedBy, overrideConflict)
        createdAppointments.push(appointment)
      } catch (err: any) {
        // If one fails and we aren't overriding conflicts, we could rollback or just skip.
        // For now, let it throw to bubble up (transaction would be better but appointmentService.book wraps its own tx)
        throw new Error(`Failed to book series instance at ${date.toISOString()}: ${err.message}`)
      }
    }

    return {
      series,
      appointments: createdAppointments
    }
  },

  async deleteSeries(workspaceId: string, seriesId: string) {
    // We could delete all future appointments in the series
    const futureAppointments = await db.appointment.findMany({
      where: { workspaceId, seriesId, startsAt: { gt: new Date() }, status: { notIn: ["cancelled", "completed", "no_show"] } }
    })

    await db.appointment.updateMany({
      where: { id: { in: futureAppointments.map(a => a.id) } },
      data: { status: "cancelled", cancellationReason: "Series cancelled" }
    })

    return { cancelledCount: futureAppointments.length }
  }
}
