// AdoreU — Customer Profile Page

import { CustomerProfileView } from "@/domains/guest/components/customer-profile-view"
import { getCustomerProfileAction, getCustomerTimelineAction, getRebookingOpportunityAction } from "@/domains/guest/actions/customer.actions"
import { getCustomerEntitlementsAction } from "@/domains/revenue/entitlements/actions/entitlement.actions"

export const metadata = { title: "Customer Profile — AdoreU" }

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  const [profileRes, timelineRes, entitlementsRes, opportunityRes] = await Promise.all([
    getCustomerProfileAction(id),
    getCustomerTimelineAction(id),
    getCustomerEntitlementsAction(id),
    getRebookingOpportunityAction(id)
  ])

  const initialData = {
    profile: profileRes.success ? profileRes.data : null,
    timeline: timelineRes.success ? timelineRes.data : null,
    memberships: entitlementsRes.success ? (entitlementsRes.data as any[]).filter((e: any) => e.blueprint?.type === "membership") : [],
    packages: entitlementsRes.success ? (entitlementsRes.data as any[]).filter((e: any) => e.blueprint?.type === "package") : [],
    opportunity: opportunityRes.success ? opportunityRes.data : null
  }

  return <CustomerProfileView customerId={id} initialData={initialData} />
}
