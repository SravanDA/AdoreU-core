import { ScheduleView } from "@/domains/scheduling/components/calendar-view"
import { getSchedulePageDataAction } from "@/domains/scheduling/actions/appointment.actions"
import { startOfDay } from "date-fns"

export const metadata = { title: "Schedule — AdoreU" }
export const dynamic = "force-dynamic"

export default async function SchedulePage() {
  const from = startOfDay(new Date())
  const to = new Date(from)
  to.setHours(23, 59, 59, 999)

  const dataRes = await getSchedulePageDataAction({ from, to })
  
  if (!dataRes.success) {
    console.error("[CalendarPage] Error:", dataRes.error)
    throw new Error(dataRes.error) // Let error boundary handle it
  }

  return <ScheduleView initialData={dataRes.data as any} />
}
