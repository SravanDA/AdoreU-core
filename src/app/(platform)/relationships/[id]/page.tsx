// AdoreU — Customer Profile Page

import { CustomerProfileView } from "@/domains/customers/components/customer-profile-view"
import { getCustomerProfileAction, getCustomerTimelineAction, getRebookingOpportunityAction } from "@/domains/customers/actions/customer.actions"
import { getActiveMembershipsAction } from "@/domains/memberships/actions/membership.actions"
import { getActivePackagesAction } from "@/domains/packages/actions/package.actions"

export const metadata = { title: "Customer Profile — AdoreU" }

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  const [profileRes, timelineRes, membershipsRes, packagesRes, opportunityRes] = await Promise.all([
    getCustomerProfileAction(id),
    getCustomerTimelineAction(id),
    getActiveMembershipsAction(id),
    getActivePackagesAction(id),
    getRebookingOpportunityAction(id)
  ])

  const initialData = {
    profile: profileRes.success ? profileRes.data : null,
    timeline: timelineRes.success ? timelineRes.data : null,
    memberships: membershipsRes.success ? membershipsRes.data : [],
    packages: packagesRes.success ? packagesRes.data : [],
    opportunity: opportunityRes.success ? opportunityRes.data : null
  }

  return <CustomerProfileView customerId={id} initialData={initialData} />
}
