import { db } from "@/lib/db"
import { GuestContextService } from "@/domains/guest/services/guest-context.service"

export class AppointmentContextService {
  /**
   * Assembles the complete context for an appointment,
   * combining the appointment details, guest context,
   * services, staff, and related historical data.
   */
  static async assemble(workspaceId: string, appointmentId: string) {
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId, workspaceId },
      include: {
        primaryStaff: true,
        resource: true,
        appointmentServices: {
          include: {
            service: true,
            staff: { include: { staff: true } },
            serviceSession: { include: { eventLogs: true, actors: true } }
          }
        },
        serviceNotes: true,
        activeExceptions: true
      }
    })

    if (!appointment) {
      throw new Error(`Appointment ${appointmentId} not found`)
    }

    // Parallel fetch related context
    const [guestContext, previousExecutions] = await Promise.all([
      appointment.customerId 
        ? GuestContextService.assemble(workspaceId, appointment.customerId)
        : null,
      appointment.customerId
        ? db.serviceExecution.findMany({
            where: { 
              workspaceId, 
              appointment: { customerId: appointment.customerId },
              serviceId: { in: appointment.appointmentServices.map(as => as.serviceId) }
            },
            orderBy: { createdAt: 'desc' },
            take: 10,
            include: { formulas: true, service: true, staff: true }
          })
        : []
    ])

    return {
      appointment: {
        id: appointment.id,
        status: appointment.status,
        type: appointment.type,
        startsAt: appointment.startsAt,
        endsAt: appointment.endsAt,
        duration: appointment.estimatedDurationMinutes,
        notes: appointment.notes
      },
      guest: guestContext,
      services: appointment.appointmentServices.map(as => ({
        id: as.id,
        service: as.service,
        duration: as.durationMinutes,
        price: Number(as.price),
        staff: as.staff.map(s => s.staff),
        session: as.serviceSession
      })),
      staff: appointment.primaryStaff,
      resource: appointment.resource,
      historicalContext: {
        previousExecutions
      },
      exceptions: appointment.activeExceptions,
      metadata: {
        assembledAt: new Date(),
        staleAfter: 5 * 60 * 1000 // 5 mins
      }
    }
  }
}
