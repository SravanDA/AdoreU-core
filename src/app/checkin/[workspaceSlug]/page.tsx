import { notFound } from "next/navigation"
import { CheckinClient } from "./checkin-client"
import { getTodayAppointmentsForCheckinAction } from "@/domains/scheduling/actions/checkin.actions"

export default async function CheckinPage({ params }: { params: Promise<{ workspaceSlug: string }> }) {
  const { workspaceSlug } = await params
  
  const result = await getTodayAppointmentsForCheckinAction(workspaceSlug)

  if (!result.success || !result.data) {
    return notFound()
  }

  const { workspace, appointments } = result.data

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start p-6 text-adu-text font-sans">
      <div className="w-full max-w-md space-y-8 mt-12">
        <div className="text-center space-y-2">
          {workspace.logoUrl ? (
            <img src={workspace.logoUrl} alt={workspace.name} className="h-8 mx-auto mb-4 object-contain" />
          ) : null}
          <h1 className="text-lg tracking-tight font-light tracking-tight">{workspace.name}</h1>
          <p className="text-adu-text-secondary text-body font-light">Welcome! Please tap your name to check in.</p>
        </div>
        
        <CheckinClient initialAppointments={appointments} workspaceSlug={workspaceSlug} />
      </div>
    </div>
  )
}
