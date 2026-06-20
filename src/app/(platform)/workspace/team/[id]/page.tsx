import { StaffProfileView } from "@/domains/team/components/staff-profile-view"

export default function StaffProfilePage({ params }: { params: { id: string } }) {
  return <StaffProfileView staffId={params.id} />
}
