import { logger } from "@/lib/logger"
import { db } from "@/lib/db"

export class ExceptionDetectorService {
  /**
   * Scans for exceptions across the workspace.
   * In a real system, this runs via a cron job every few minutes,
   * or is triggered by specific event listeners.
   */
  static async scanForExceptions(workspaceId: string) {
    logger.info(`[ExceptionDetector] Scanning for exceptions in workspace ${workspaceId}`)
    await this.detectCustomerLate(workspaceId)
    await this.detectServiceOvertime(workspaceId)
  }

  private static async detectCustomerLate(workspaceId: string) {
    const now = new Date()
    const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60000)

    // Find appointments that should have started > 15 mins ago but aren't checked in
    const lateAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        status: { in: ['booked', 'confirmed'] },
        startsAt: { lt: fifteenMinutesAgo },
        deletedAt: null
      },
      include: { customer: true }
    })

    for (const appt of lateAppointments) {
      // Check if an exception already exists for this appointment
      const existing = await db.activeException.findFirst({
        where: {
          workspaceId,
          type: 'customer_late',
          affectedAppointments: { some: { id: appt.id } } // appointment relation
        }
      })

      if (!existing) {
        await db.activeException.create({
          data: {
            workspaceId,
            type: 'customer_late',
            status: 'raised',
            priorityScore: appt.customer?.isVip ? 80 : 50,
            escalationLevel: 'tier_1_reception',
            slaMinutes: 15,
            reason: `Customer ${appt.customer?.fullName || 'Unknown'} is > 15 mins late.`,
            affectedAppointments: { connect: { id: appt.id } }
          }
        })
        logger.info(`[ExceptionDetector] Raised customer_late exception for appointment ${appt.id}`)
      }
    }
  }

  private static async detectServiceOvertime(workspaceId: string) {
    const now = new Date()

    // Find appointments currently in service
    const inServiceAppointments = await db.appointment.findMany({
      where: {
        workspaceId,
        status: 'in_service',
        deletedAt: null
      },
      include: { customer: true, primaryStaff: true }
    })

    for (const appt of inServiceAppointments) {
      const plannedEnd = new Date(appt.endsAt)
      const overtimeThreshold = new Date(plannedEnd.getTime() + 15 * 60000) // 15 mins past planned end

      if (now > overtimeThreshold) {
        const existing = await db.activeException.findFirst({
          where: {
            workspaceId,
            type: 'service_overtime',
            affectedAppointments: { some: { id: appt.id } }
          }
        })

        if (!existing) {
          const impactMinutes = Math.floor((now.getTime() - plannedEnd.getTime()) / 60000)
          await db.activeException.create({
            data: {
              workspaceId,
              type: 'service_overtime',
              status: 'raised',
              priorityScore: 70, // High priority as it impacts schedule
              escalationLevel: 'tier_2_manager',
              slaMinutes: 10,
              reason: `Service for ${appt.customer?.fullName || 'Unknown'} is running ${impactMinutes} mins over.`,
              impactMinutes,
              affectedAppointments: { connect: { id: appt.id } },
              ownerId: appt.primaryStaffId
            }
          })
          logger.info(`[ExceptionDetector] Raised service_overtime exception for appointment ${appt.id}`)
        }
      }
    }
  }
}
