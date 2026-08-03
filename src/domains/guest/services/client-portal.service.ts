import { db } from "@/lib/db"

/**
 * Service to handle Client Portal tokens and logic.
 * For this prototype, we use base64url encoded customer IDs as the token.
 */
export class ClientPortalService {
  
  static generateToken(customerId: string): string {
    return Buffer.from(customerId).toString("base64url")
  }

  static decodeToken(token: string): string {
    return Buffer.from(token, "base64url").toString("utf-8")
  }

  static async getPortalDataFromToken(token: string) {
    try {
      const customerId = this.decodeToken(token)
      
      const customer = await db.customer.findUnique({
        where: { id: customerId },
        include: {
          workspace: true,
          appointments: {
            where: {
              startsAt: { gte: new Date() },
              status: { in: ["booked", "confirmed", "checked_in"] }
            },
            orderBy: { startsAt: "asc" },
            include: {
              primaryStaff: true,
              appointmentServices: {
                include: { service: true }
              }
            }
          },
          // Historical appointments
          ownedEntitlements: {
            where: { status: "active" },
            include: {
              blueprint: true
            }
          }
        }
      })

      if (!customer) return null

      return customer
    } catch (error) {
      console.error("Failed to decode portal token:", error)
      return null
    }
  }

  static async updateClientProfile(token: string, payload: { phone?: string, email?: string }) {
    const customerId = this.decodeToken(token)
    
    const customer = await db.customer.findUnique({
      where: { id: customerId }
    })

    if (!customer) throw new Error("Customer not found")

    const updated = await db.customer.update({
      where: { id: customerId },
      data: {
        ...(payload.phone ? { phone: payload.phone } : {}),
        ...(payload.email ? { email: payload.email } : {})
      }
    })

    return updated
  }

  static async cancelAppointment(token: string, appointmentId: string, reason: string) {
    const customerId = this.decodeToken(token)

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId }
    })

    if (!appointment || appointment.customerId !== customerId) {
       throw new Error("Appointment not found or unauthorized")
    }

    // Checking if within 24 hours
    const hoursUntil = (new Date(appointment.startsAt).getTime() - Date.now()) / (1000 * 60 * 60)
    if (hoursUntil < 24) {
       throw new Error("Appointments cannot be cancelled within 24 hours. Please call the salon.")
    }

    const updated = await db.appointment.update({
      where: { id: appointmentId },
      data: {
        status: "cancelled",
        cancellationReason: reason
      }
    })

    return updated
  }
}
