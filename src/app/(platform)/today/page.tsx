

import { TodayView } from "@/domains/today/components/today-view"
import { getTodayOverviewAction } from "@/domains/today/actions/today.actions"
import { Suspense } from "react"

export const metadata = { title: "Today" }

export default async function TodayPage() {
  const res = await getTodayOverviewAction()
  if (!res.success) {
    throw new Error(res.error || "Failed to load Today page data")
  }
  return <TodayView initialData={res.data!} />
}
