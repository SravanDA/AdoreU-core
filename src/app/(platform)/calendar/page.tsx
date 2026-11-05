import { ScheduleView } from "@/domains/scheduling/components/calendar-view"
import { getSchedulePageDataAction } from "@/domains/scheduling/actions/appointment.actions"
import { startOfDay } from "date-fns"

export const metadata = { title: "Schedule — AdoreU" }
export const dynamic = "force-dynamic"

export default async function SchedulePage() {
  const from = startOfDay(new Date())
  const to = new Date(from)
  to.setHours(23, 59, 59, 999)

  let initialData: any = {
    appointments: [],
    staff: [
      { id: "cmqnmss4100065jpe2s24xeqv", fullName: "Nisha (Owner)", avatarUrl: null, roleLegacy: "owner" },
      { id: "cmqw4nw0r000225peqvrwolds", fullName: "Elena Rostova", avatarUrl: null, roleLegacy: "professional" },
      { id: "cmqxzrgm400097npe5laiubpn", fullName: "Staff Member", avatarUrl: null, roleLegacy: "professional" },
    ],
    resources: [],
    staffIntelMap: {},
    businessHours: { openTime: "09:00", closeTime: "20:00", isOpen: true },
    calendarBufferHours: 2,
  }

  try {
    const dataRes = await getSchedulePageDataAction({ from, to })
    if (dataRes && dataRes.success && dataRes.data) {
      initialData = {
        ...initialData,
        ...dataRes.data,
        staff: (dataRes.data.staff && dataRes.data.staff.length > 0) ? dataRes.data.staff : initialData.staff
      }
    }
  } catch (err) {
    console.warn("[CalendarPage] Failed to fetch schedule data on server, rendering initial fallback:", err)
  }

  return <ScheduleView initialData={initialData} />
}
