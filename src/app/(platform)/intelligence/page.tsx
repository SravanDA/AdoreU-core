import { Suspense } from "react"
import { loadSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { checkCapability } from "@/lib/capability"
import { getCommandCenterData } from "@/domains/intelligence/actions/intelligence-v3.actions"
import { CommandCenter } from "@/domains/intelligence/components/command-center"

export const dynamic = "force-dynamic"

export default async function IntelligencePage() {
  const session = await loadSession()
  if (!session) redirect("/login")

  const canView = await checkCapability({ 
    workspaceId: session.workspace.id, 
    userId: session.user.id, 
    capabilityCode: "intel:business_pulse.view" 
  })

  if (!canView) {
    redirect("/insights")
  }

  const data = await getCommandCenterData()

  return (
    <Suspense fallback={null}>
      <div className="flex flex-col h-full w-full bg-adu-background overflow-y-auto animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-0">
        <CommandCenter data={data} />
      </div>
    </Suspense>
  )
}
