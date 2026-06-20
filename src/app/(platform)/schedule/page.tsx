import { ScheduleView } from "@/domains/appointments/components/schedule-view"
import { listAppointmentsAction } from "@/domains/appointments/actions/appointment.actions"
import { listTeamMembersAction, getStaffIntelligenceAction } from "@/domains/team/actions/team.actions"
import { startOfDay } from "date-fns"

export const metadata = { title: "Schedule — AdoreU" }

export default async function SchedulePage() {
  const from = startOfDay(new Date())
  const to = new Date(from)
  to.setHours(23, 59, 59, 999)

  const [apptRes, staffRes] = await Promise.all([
    listAppointmentsAction({ from, to }),
    listTeamMembersAction({ status: "active" })
  ])

  const initialAppointments = apptRes.success ? (apptRes.data as any) : []
  let initialStaff = staffRes.success ? (staffRes.data as any).filter((s: any) => s.role === "professional" || s.role === "owner") : []
  
  // Fetch intelligence map
  const intelPromises = initialStaff.map((s: any) => getStaffIntelligenceAction(s.id))
  const intelResults = await Promise.all(intelPromises)
  const staffIntelMap: Record<string, any> = {}
  intelResults.forEach((res, index) => {
    if (res.success) {
      staffIntelMap[initialStaff[index].id] = res.data
    }
  })

  return <ScheduleView initialData={{ appointments: initialAppointments, staff: initialStaff, staffIntelMap }} />
}
