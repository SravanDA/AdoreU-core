import { Metadata } from "next"
import { getPublicWorkspaceDetailsAction } from "@/domains/scheduling/actions/public-booking.actions"
import { BookingClient } from "./BookingClient"
import { notFound } from "next/navigation"

export async function generateMetadata({ params }: { params: Promise<{ workspaceSlug: string }> }): Promise<Metadata> {
  const resolvedParams = await params
  const res = await getPublicWorkspaceDetailsAction(resolvedParams.workspaceSlug)
  const name = res.success && res.data ? res.data.name : "AdoreU"
  
  return {
    title: `Book at ${name} | AdoreU`,
    description: "Book your next experience.",
  }
}

export default async function BookingPage({ params }: { params: Promise<{ workspaceSlug: string }> }) {
  const resolvedParams = await params
  const res = await getPublicWorkspaceDetailsAction(resolvedParams.workspaceSlug)
  
  if (!res.success || !res.data) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-adu-background flex flex-col font-sans">
      <BookingClient {...res.data} slug={resolvedParams.workspaceSlug} />
    </div>
  )
}
