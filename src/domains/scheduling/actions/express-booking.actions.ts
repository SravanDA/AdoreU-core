"use server"

import { ExpressBookingService } from "../services/express-booking.service"

export async function getExpressBookingDetailsAction(token: string) {
  try {
    const data = await ExpressBookingService.getAppointmentFromToken(token)
    if (!data) {
      return { success: false, error: "Invalid or expired link" }
    }
    
    // We only send safe data to the client
    const safeData = {
      id: data.id,
      startsAt: data.startsAt,
      endsAt: data.endsAt,
      status: data.status,
      customer: data.customer ? {
        id: data.customer.id,
        fullName: data.customer.fullName,
        phone: data.customer.phone,
        email: data.customer.email
      } : null,
      staff: data.primaryStaff ? {
        fullName: data.primaryStaff.fullName,
        avatarUrl: data.primaryStaff.avatarUrl
      } : null,
      services: data.appointmentServices.map(s => ({
        name: s.service?.name,
        duration: s.durationMinutes,
        price: s.price
      })),
      workspace: data.workspace ? {
        name: data.workspace.name,
      } : null
    }

    return { success: true, data: safeData }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function confirmExpressBookingAction(token: string, payload: { fullName?: string, email?: string }) {
  try {
    const result = await ExpressBookingService.confirmBooking(token, payload)
    return { success: true, data: result }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function generateExpressBookingLinkAction(appointmentId: string) {
  try {
    const token = ExpressBookingService.generateToken(appointmentId)
    // In production, this would be an absolute URL
    // For local dev, we just return the path so the frontend can prepend window.location.origin
    const link = `/booking/express/${token}`
    return { success: true, data: { link, token } }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
