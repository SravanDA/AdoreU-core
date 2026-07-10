import { db } from "@/lib/db"
import { PreparedActionService } from "@/domains/intelligence/core/prepared-action.service"

export class AutoRebookService {
  static async evaluateRebookOpportunity(workspaceId: string, appointmentId: string) {
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        appointmentServices: { include: { service: true } },
        customer: true,
        primaryStaff: true
      }
    })

    if (!appointment || !appointment.customer) return

    // Find the service with the most strict rebook schedule
    const rebookServices = appointment.appointmentServices.filter(s => s.service.recommendedRebookWeeks)
    if (rebookServices.length === 0) return

    // Pick the primary service
    const primaryService = rebookServices[0].service

    // Calculate next date
    const nextDate = new Date(appointment.startsAt)
    nextDate.setDate(nextDate.getDate() + (primaryService.recommendedRebookWeeks! * 7))

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 5) // Action valid for 5 days

    await PreparedActionService.propose({
      workspaceId,
      actionType: 'rebook',
      title: `Rebook ${appointment.customer.fullName} for ${primaryService.name}`,
      description: `Recommended rebooking in ${primaryService.recommendedRebookWeeks} weeks (around ${nextDate.toLocaleDateString()}).`,
      confidence: 85,
      reasoning: [
        `Service "${primaryService.name}" has a recommended rebooking interval of ${primaryService.recommendedRebookWeeks} weeks.`,
        `Guest typically books with ${appointment.primaryStaff?.fullName || 'any staff'}.`
      ],
      actionPayload: {
        customerId: appointment.customerId,
        serviceId: primaryService.id,
        preferredStaffId: appointment.primaryStaffId,
        suggestedDate: nextDate,
        channel: "whatsapp",
        templateName: "appointment_reminder"
      },
      expiresAt
    })
  }
}
