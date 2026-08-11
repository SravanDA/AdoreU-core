import { Suspense } from "react"
import { loadSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { checkCapability } from "@/lib/capability"
import { getCommandCenterData } from "@/domains/intelligence/actions/intelligence-v3.actions"
import { CommandCenter } from "@/domains/intelligence/components/command-center"
import { YieldDashboard } from "@/domains/intelligence/components/yield-dashboard"
import { isFeatureEnabled } from "@/lib/feature-flags"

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
  const yieldEnabled = await isFeatureEnabled(session.workspace.id, "yield_engine")

  return (
    <Suspense fallback={null}>
      <div className="flex flex-col h-full w-full bg-adu-background overflow-y-auto min-h-0 space-y-12 pb-24">
        <CommandCenter data={data} />
        
        <div className="px-6 shrink-0 border-t border-adu-border pt-12">
          <div className="mb-6 flex items-center justify-between max-w-5xl mx-auto">
            <h2 className="text-base font-medium tracking-tight text-white">Premium Add-ons</h2>
          </div>
          <YieldDashboard initialEnabled={yieldEnabled} />
        </div>
      </div>
    </Suspense>
  )
}
