import { db } from "@/lib/db"
import { AppointmentStatus } from "@prisma/client"

/**
 * Service to handle Express Booking tokens and logic.
 * For this prototype, we use base64url encoded appointment IDs as the token.
 * In production, this would use signed JWTs with expiration, or DB-persisted tokens.
 */
export class ExpressBookingService {
  
  static generateToken(appointmentId: string): string {
    return Buffer.from(appointmentId).toString("base64url")
  }

  static decodeToken(token: string): string {
    return Buffer.from(token, "base64url").toString("utf-8")
  }

  static async getAppointmentFromToken(token: string) {
    try {
      const appointmentId = this.decodeToken(token)
      
      const appointment = await db.appointment.findUnique({
        where: { id: appointmentId },
        include: {
          customer: true,
          primaryStaff: true,
          appointmentServices: {
            include: {
              service: true
            }
          },
          workspace: true
        }
      })

      if (!appointment) return null

      return appointment
    } catch (error) {
      console.error("Failed to decode token:", error)
      return null
    }
  }

  static async confirmBooking(token: string, payload: { fullName?: string, email?: string }) {
    const appointmentId = this.decodeToken(token)
    
    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { customer: true }
    })

    if (!appointment) throw new Error("Appointment not found")

    // Update customer info if provided
    if (appointment.customerId && payload.fullName) {
       await db.customer.update({
         where: { id: appointment.customerId },
         data: {
           fullName: payload.fullName,
           ...(payload.email ? { email: payload.email } : {})
         }
       })
    }

    // Update appointment status to confirmed
    const updated = await db.appointment.update({
      where: { id: appointmentId },
      data: {
        status: "confirmed" as AppointmentStatus
      }
    })

    return updated
  }
}
