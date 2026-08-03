"use server"

import { serializeClient } from "@/lib/serialize"


import { ActionResult, ok, fail } from "@/lib/action-result"

import { loadSession } from "@/lib/session"
import { db } from "@/lib/db"
import { requireCapability } from "@/lib/capability"



import { cache } from "react"

export const getAppointmentCoreAction = cache(async (appointmentId: string) => {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "scheduling:appointment.view" })
    
    const appointment = await db.appointment.findUnique({
      where: {
        id: appointmentId,
        workspaceId: session.workspace.id,
      },
      include: {
        primaryStaff: true,
        resource: true,
        appointmentServices: {
          include: {
            service: true,
            staff: { include: { staff: true } }
          },
          orderBy: { sortOrder: 'asc' }
        },
        serviceNotes: {
          orderBy: { createdAt: 'desc' }
        },
        customer: true, // Just the core customer record, no deep relations
      }
    })

    if (!appointment) throw new Error("Appointment not found")
    return ok(serializeClient(appointment))
  } catch (e) {
    return fail(e)
  }
})

export const getCustomerHistoryAction = cache(async (customerId: string) => {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "guest:customer.view" })
    
    const customer = await db.customer.findUnique({
      where: { id: customerId, workspaceId: session.workspace.id },
      include: {
        memories: {
          where: { importance: "critical" },
          orderBy: { createdAt: 'desc' }
        },
        visits: {
          orderBy: { visitDate: 'desc' },
          take: 5,
          include: { appointments: { include: { appointmentServices: { include: { service: true } } } } }
        }
      }
    })

    if (!customer) throw new Error("Customer not found")
    return ok(serializeClient(customer))
  } catch (e) {
    return fail(e)
  }
})

export const getCustomerMembershipsAction = cache(async (customerId: string) => {
  return ok({ memberships: [], packages: [] })
})

// Keep the old action temporarily if anything else depends on it, but marked as deprecated
export async function getAppointmentWorkspaceContextAction(appointmentId: string) {
  // We can just reconstruct the massive object by calling the three cached functions
  // to avoid immediately breaking any component that hasn't been migrated yet.
  const coreRes = await getAppointmentCoreAction(appointmentId)
  if (!coreRes.success) return coreRes

  const appointment = coreRes.data
  
  if (appointment.customerId) {
    const historyRes = await getCustomerHistoryAction(appointment.customerId)
    
    if (historyRes.success) {
      Object.assign(appointment.customer || {}, {
        memories: historyRes.data.memories,
        visits: historyRes.data.visits,
      })
    }
  }

  return ok(serializeClient(appointment))
}
