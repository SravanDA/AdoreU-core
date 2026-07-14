import { Suspense } from "react"
import { loadSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { InsightsHub } from "@/domains/intelligence/components/insights-hub"

export const dynamic = "force-dynamic"

export default async function ReportsPage() {
  const session = await loadSession()
  if (!session) redirect("/login")

  return (
    <Suspense fallback={null}>
      <InsightsHub />
    </Suspense>
  )
}
