import { ActionExecutor } from "./index"
import { db } from "@/lib/db"

export const resourceReassignExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { appointmentId, newStaffId } = payload
  
  await db.appointment.update({
    where: { id: appointmentId },
    data: { primaryStaffId: newStaffId }
  })

  // We should ideally emit APPOINTMENT_STAFF_CHANGED, but the service handles that.
  // For MVP, direct update is sufficient for the executor.

  return { success: true, message: `Reassigned appointment ${appointmentId} to staff ${newStaffId}.` }
}
