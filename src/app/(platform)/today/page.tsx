export const dynamic = "force-dynamic";
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { loadSession } from "@/lib/session"
import { OwnerTodayShell } from "@/domains/today/components/owner-today-shell"
import { OwnerTodaySkeleton } from "@/domains/today/components/owner-today-skeleton"
import { StaffTodayView } from "@/domains/team/components/staff-today-view"

export const metadata = {
  title: "Today | AdoreU",
}

export default async function TodayPage() {
  const session = await loadSession()
  const roleName = session.membership?.roleName?.toLowerCase() || ""

  // F8: Reception staff's natural home is the calendar, not the metrics dashboard
  if (roleName === "receptionist" || roleName === "reception") {
    redirect("/calendar")
  }

  const isOwnerOrManager = roleName === "owner" || roleName === "manager" || roleName === "admin"

  if (isOwnerOrManager) {
    return (
      <Suspense fallback={<OwnerTodaySkeleton />}>
        <OwnerTodayShell />
      </Suspense>
    )
  }

  // Fallback to Stylist/Staff My Day view
  return (
    <div className="w-full min-h-screen bg-adu-background">
      <StaffTodayView staffId={session.user.id} />
    </div>
  )
}

