// AdoreU — Business Operating System

import { BusinessPulseView } from "@/domains/business/components/business-pulse-view"

import { getBusinessPulse } from "@/domains/business/actions/business.actions"
import { Suspense } from "react"
import { DecisionCardSkeleton } from "@/domains/business/components/decision-card"
import { HealthCardSkeleton } from "@/domains/business/components/health-card"

export const metadata = { title: "Business Pulse" }

export default async function BusinessPage() {
  const pulseData = await getBusinessPulse()
  return <BusinessPulseView initialData={pulseData} />
}
