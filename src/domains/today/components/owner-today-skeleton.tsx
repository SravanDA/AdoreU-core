"use client"

import { getRegisteredWidgets } from "../registry/today-widget-registry"

export function OwnerTodaySkeleton() {
  // The skeleton shell doesn't have feature flags yet, so it just renders
  // the loading states of all default-enabled widgets.
  const allWidgets = getRegisteredWidgets()
  const section1 = allWidgets.find(w => w.id === "pulse")
  const section2 = allWidgets.find(w => w.id === "mission")
  const section3 = allWidgets.find(w => w.id === "snapshot")
  const section4 = allWidgets.find(w => w.id === "floor")
  const section5 = allWidgets.find(w => w.id === "moments")

  return (
    <main 
      className="w-full min-h-screen bg-adu-background pb-24 flex flex-col"
      aria-label="Loading Today..."
    >
      {/* Section 1: Business Hero */}
      {section1 && (
        <section aria-hidden="true" className="w-full">
          <section1.loadingComponent />
        </section>
      )}

      {/* Section 2: Today's Mission */}
      {section2 && (
        <section aria-hidden="true" className="w-full">
          <section2.loadingComponent />
        </section>
      )}

      {/* Sections 3 & 4: Business Snapshot + Live Business (Side-by-side on desktop) */}
      {(section3 || section4) && (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.04] border-t border-b border-adu-border">
          {section3 && (
            <section aria-hidden="true" className="w-full pt-8">
              <section3.loadingComponent />
            </section>
          )}
          
          {section4 && (
            <section aria-hidden="true" className="w-full pt-8">
              <section4.loadingComponent />
            </section>
          )}
        </div>
      )}

      {/* Section 5: Opportunities */}
      {section5 && (
        <section aria-hidden="true" className="w-full mt-8">
          <section5.loadingComponent />
        </section>
      )}
    </main>
  )
}
