import { getSchedulePageDataAction } from "../src/domains/scheduling/actions/appointment.actions"
import { startOfDay } from "date-fns"

async function main() {
  const from = startOfDay(new Date())
  const to = new Date(from)
  to.setHours(23, 59, 59, 999)

  console.log("Fetching...")
  const res = await getSchedulePageDataAction({ from, to })
  
  if (!res.success) {
    console.error("FAILED:", res.error)
  } else {
    console.log("SUCCESS. Appointments count:", res.data?.appointments?.length)
    console.log("Staff count:", res.data?.staff?.length)
  }
}
main()
