import { ActionExecutor } from "./index"
import { db } from "@/lib/db"

export const scheduleConflictResolverExecutor: ActionExecutor = async (workspaceId, payload) => {
  const { appointmentId, newTime } = payload
  
  await db.appointment.update({
    where: { id: appointmentId },
    data: { startsAt: new Date(newTime) } // We would also update endsAt accordingly
  })

  return { success: true, message: `Resolved conflict for appointment ${appointmentId} to new time ${newTime}.` }
}
