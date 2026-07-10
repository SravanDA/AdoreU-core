import { StaffProfileView } from "@/domains/team/components/staff-profile-view"

export default async function StaffProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <StaffProfileView staffId={resolvedParams.id} />
}
