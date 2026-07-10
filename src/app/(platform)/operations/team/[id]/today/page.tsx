import { StaffTodayView } from "@/domains/team/components/staff-today-view"

export default function StaffTodayPage({ params }: { params: { id: string } }) {
  return <StaffTodayView staffId={params.id} />
}
