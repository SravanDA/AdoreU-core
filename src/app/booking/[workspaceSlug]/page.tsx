import { Metadata } from "next"
import { getPublicWorkspaceDetailsAction } from "@/domains/scheduling/actions/public-booking.actions"
import { BookingClient } from "./BookingClient"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Book Appointment | AdoreU",
  description: "Book your next experience.",
}

export default async function BookingPage({ params }: { params: { workspaceSlug: string } }) {
  const res = await getPublicWorkspaceDetailsAction(params.workspaceSlug)
  
  if (!res.success || !res.data) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-adu-background flex flex-col font-sans">
      <BookingClient {...res.data} slug={params.workspaceSlug} />
    </div>
  )
}
