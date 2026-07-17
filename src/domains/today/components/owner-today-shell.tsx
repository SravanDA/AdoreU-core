import { Suspense } from "react"
import { todayOrchestratorService } from "../services/today-orchestrator.service"
import { loadSession } from "@/lib/session"
import { isZoneError } from "../types/widget-registry.types"
import { TodayWidgetError } from "./today-error"

import { VitalSigns, VitalSignsSkeleton } from "./zones/vital-signs"
import { TheFloor, TheFloorSkeleton } from "./zones/the-floor"
import { NextMove, NextMoveSkeleton } from "./zones/next-move"
import { MomentumStrip, MomentumStripSkeleton } from "./zones/momentum-strip"

interface OwnerTodayShellProps {
  branchId?: string
}

export async function OwnerTodayShell({ branchId }: OwnerTodayShellProps) {
  return (
    <main 
      className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden bg-adu-background text-adu-text font-sans antialiased"
      aria-label="Today — Operations Cockpit"
    >
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 py-6 md:px-8 md:py-10 space-y-8">
        
        {/* Layer 1: Glance */}
        <section aria-label="Vital Signs">
          <Suspense fallback={<VitalSignsSkeleton />}>
            <VitalSignsLoader branchId={branchId} />
          </Suspense>
        </section>

        {/* Layer 2 & 3: Details & Execute */}
        <section aria-label="Operational Details" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Suspense fallback={<TheFloorSkeleton />}>
            <TheFloorLoader branchId={branchId} />
          </Suspense>

          <Suspense fallback={<NextMoveSkeleton />}>
            <NextMoveLoader branchId={branchId} />
          </Suspense>
        </section>

        {/* Momentum Strip */}
        <section aria-label="Momentum">
          <Suspense fallback={<MomentumStripSkeleton />}>
            <MomentumStripLoader branchId={branchId} />
          </Suspense>
        </section>
        
      </div>
    </main>
  )
}

async function VitalSignsLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  const workspaceId = session.workspace.id
  try {
    const [pulse, floor, mission, whispers] = await Promise.all([
      todayOrchestratorService.getPulse(workspaceId, branchId),
      todayOrchestratorService.getFloor(workspaceId, branchId),
      todayOrchestratorService.getMission(workspaceId, session.user.id, session.user.fullName, branchId),
      todayOrchestratorService.getWhispers(workspaceId)
    ])
    if (isZoneError(pulse) || isZoneError(floor) || isZoneError(mission)) return <TodayWidgetError widgetName="Vital Signs" />
    return <VitalSigns data={{ pulse, floor, mission, whispers }} />
  } catch (e) {
    return <TodayWidgetError widgetName="Vital Signs" />
  }
}

async function TheFloorLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  try {
    const floor = await todayOrchestratorService.getFloor(session.workspace.id, branchId)
    if (isZoneError(floor)) return <TodayWidgetError widgetName="The Floor" />
    return <TheFloor data={floor} />
  } catch (e) {
    return <TodayWidgetError widgetName="The Floor" />
  }
}

async function NextMoveLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  try {
    const mission = await todayOrchestratorService.getMission(session.workspace.id, session.user.id, session.user.fullName, branchId)
    if (isZoneError(mission)) return <TodayWidgetError widgetName="Next Move" />
    return <NextMove data={mission} />
  } catch (e) {
    return <TodayWidgetError widgetName="Next Move" />
  }
}

async function MomentumStripLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  try {
    const [pulse, mission] = await Promise.all([
      todayOrchestratorService.getPulse(session.workspace.id, branchId),
      todayOrchestratorService.getMission(session.workspace.id, session.user.id, session.user.fullName, branchId)
    ])
    if (isZoneError(pulse) || isZoneError(mission)) return <TodayWidgetError widgetName="Momentum" />
    return <MomentumStrip data={{ pulse, mission }} />
  } catch (e) {
    return <TodayWidgetError widgetName="Momentum" />
  }
}
