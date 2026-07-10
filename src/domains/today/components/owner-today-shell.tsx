import { Suspense } from "react"
import { getRegisteredWidgets } from "../registry/today-widget-registry"
import type { WidgetDefinition, WidgetId } from "../types/widget-registry.types"
import type { TodayMeta } from "../types/owner-today.types"
import { isZoneError } from "../types/widget-registry.types"

import {
  getMetaAction,
  getPulseAction,
  getMissionAction,
  getMomentsAction,
  getFloorAction,
} from "../actions/owner-today.actions"

interface OwnerTodayShellProps {
  branchId?: string
}

export async function OwnerTodayShell({ branchId }: OwnerTodayShellProps) {
  const metaRes = await getMetaAction(branchId)
  
  if (!metaRes.success || !metaRes.data) {
    throw new Error("Failed to load Today configuration. Please refresh.")
  }

  const meta = metaRes.data
  const allWidgets = getRegisteredWidgets()
  
  const enabledWidgets = allWidgets.filter((widget) => {
    const flagValue = meta.featureFlags[widget.featureFlagKey]
    if (flagValue === undefined) return widget.defaultEnabled
    return flagValue === true
  })

  // Group widgets into sections
  const section1 = enabledWidgets.find(w => w.id === "pulse")
  const section2 = enabledWidgets.find(w => w.id === "mission")
  const section3 = enabledWidgets.find(w => w.id === "snapshot")
  const section4 = enabledWidgets.find(w => w.id === "floor")
  const section5 = enabledWidgets.find(w => w.id === "moments")

  return (
    <main 
      className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden bg-[#000000] text-white font-sans antialiased flex flex-col"
      aria-label="Today — Business Operating System"
    >
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        {/* Section 1: Business Hero */}
        {section1 && (
          <Suspense fallback={<section aria-label={`${section1.name} (Loading)`} className="w-full"><section1.loadingComponent /></section>}>
            <ServerWidgetResolver widget={section1} meta={meta} branchId={branchId} />
          </Suspense>
        )}

        {/* Section 2: Today's Mission */}
        {section2 && (
          <Suspense fallback={<section aria-label={`${section2.name} (Loading)`} className="w-full"><section2.loadingComponent /></section>}>
            <ServerWidgetResolver widget={section2} meta={meta} branchId={branchId} />
          </Suspense>
        )}

        {/* Sections 3 & 4: Business Snapshot + Live Business (Side-by-side on desktop) */}
        {(section3 || section4) && (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.04] border-t border-b border-white/[0.04]">
            {section3 && (
              <Suspense fallback={<section aria-label={`${section3.name} (Loading)`} className="w-full"><section3.loadingComponent /></section>}>
                <ServerWidgetResolver widget={section3} meta={meta} branchId={branchId} />
              </Suspense>
            )}
            
            {section4 && (
              <Suspense fallback={<section aria-label={`${section4.name} (Loading)`} className="w-full"><section4.loadingComponent /></section>}>
                <ServerWidgetResolver widget={section4} meta={meta} branchId={branchId} />
              </Suspense>
            )}
          </div>
        )}

        {/* Section 5: Opportunities */}
        {section5 && (
          <Suspense fallback={<section aria-label={`${section5.name} (Loading)`} className="w-full mt-8"><section5.loadingComponent /></section>}>
            <ServerWidgetResolver widget={section5} meta={meta} branchId={branchId} />
          </Suspense>
        )}
      </div>
    </main>
  )
}

// ─── Universal Server Widget Resolver ─────────────────────────────────────────

async function ServerWidgetResolver({ 
  widget, 
  meta, 
  branchId 
}: { 
  widget: WidgetDefinition<any>; 
  meta: TodayMeta; 
  branchId?: string 
}) {
  let zoneData: any

  // Map registry ID to specific Server Action
  try {
    if (widget.id === "pulse" || widget.id === "snapshot") {
      // Both pulse and snapshot consume the same data payload
      const res = await getPulseAction(branchId)
      zoneData = res.success ? res.data : { _error: "pulse_unavailable" }
    } else if (widget.id === "mission") {
      const res = await getMissionAction(branchId)
      zoneData = res.success ? res.data : { _error: "mission_unavailable" }
    } else if (widget.id === "moments") {
      const res = await getMomentsAction(branchId)
      zoneData = res.success ? res.data : { _error: "moments_unavailable" }
    } else if (widget.id === "floor") {
      const res = await getFloorAction(branchId)
      zoneData = res.success ? res.data : { _error: "floor_unavailable" }
    }
  } catch (e) {
    zoneData = { _error: "fetch_failed" }
  }

  // 1. Error State
  if (isZoneError(zoneData)) {
    return (
      <section aria-label={`${widget.name} (Error)`} className="my-4">
        <widget.errorComponent retry={() => {}} />
      </section>
    )
  }

  // 2. Empty State
  const isEmpty = 
    zoneData === null || 
    zoneData === undefined || 
    (Array.isArray(zoneData) && zoneData.length === 0)

  if (isEmpty) {
    return (
      <section aria-label={`${widget.name} (Empty)`} className="w-full h-full pt-8">
        <widget.emptyComponent />
      </section>
    )
  }

  // 3. Loaded State
  return (
    <section aria-label={widget.name} className={widget.id === "floor" || widget.id === "snapshot" ? "w-full pt-8" : "w-full"}>
      <widget.component data={zoneData} phase={meta.dayPhase} />
    </section>
  )
}
