"use server"

import { ClientPortalService } from "../services/client-portal.service"
import { revalidatePath } from "next/cache"

export async function getClientPortalDataAction(token: string) {
  try {
    const data = await ClientPortalService.getPortalDataFromToken(token)
    if (!data) {
      return { success: false, error: "Invalid or expired link" }
    }
    
    // Send safe data to the client
    const safeData = {
      id: data.id,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      workspace: data.workspace ? { name: data.workspace.name } : null,
      upcomingAppointments: data.appointments.map(a => ({
        id: a.id,
        startsAt: a.startsAt,
        status: a.status,
        staff: a.primaryStaff ? { fullName: a.primaryStaff.fullName } : null,
        services: a.appointmentServices.map(s => ({
          name: s.service?.name,
          duration: s.durationMinutes,
          price: Number(s.price)
        }))
      })),
      pastVisits: data.appointments.filter(a => a.status === 'completed' || a.status === 'checked_out').map(v => ({
        id: v.id,
        startsAt: v.startsAt,
        staff: v.primaryStaff ? { fullName: v.primaryStaff.fullName } : null,
        services: v.appointmentServices.map(s => ({
          name: s.service?.name
        }))
      })),
      entitlements: data.ownedEntitlements.map(e => ({
        id: e.id,
        name: e.blueprint?.name,
        expiresAt: e.currentPeriodEnd,
        balance: null // balance is calculated from ledger, not on entitlement
      }))
    }

    return { success: true, data: safeData }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function updateClientProfileAction(token: string, payload: { phone?: string, email?: string }) {
  try {
    const result = await ClientPortalService.updateClientProfile(token, payload)
    revalidatePath("/customers")
    return { success: true, data: result }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function cancelPortalAppointmentAction(token: string, appointmentId: string, reason: string) {
  try {
    const result = await ClientPortalService.cancelAppointment(token, appointmentId, reason)
    revalidatePath("/calendar")
    return { success: true, data: result }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function generateClientPortalLinkAction(customerId: string) {
  try {
    const token = ClientPortalService.generateToken(customerId)
    const link = `/portal/${token}`
    return { success: true, data: { link, token } }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
