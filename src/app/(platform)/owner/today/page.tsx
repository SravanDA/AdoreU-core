import { OwnerTodayView } from "@/domains/today/components/owner-today-view"
import { getOwnerDashboardAction } from "@/domains/today/actions/owner-today.actions"

export const metadata = {
  title: "Today | AdoreU",
}

export default async function OwnerTodayPage() {
  const res = await getOwnerDashboardAction()
  if (!res.success || !res.data) {
    throw new Error("Failed to load Today dashboard")
  }
  return <OwnerTodayView initialData={res.data} />
}
