"use client"

import { VitalSignsSkeleton } from "./zones/vital-signs"
import { TheFloorSkeleton } from "./zones/the-floor"
import { NextMoveSkeleton } from "./zones/next-move"
import { MomentumStripSkeleton } from "./zones/momentum-strip"

export function OwnerTodaySkeleton() {
  return (
    <main 
      className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden bg-adu-background text-adu-text font-sans antialiased"
      aria-label="Loading Today..."
    >
      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 py-6 md:px-8 md:py-10 space-y-8">
        
        {/* Layer 1: Glance */}
        <section aria-hidden="true">
          <VitalSignsSkeleton />
        </section>

        {/* Layer 2 & 3: Details & Execute */}
        <section aria-hidden="true" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <TheFloorSkeleton />
          <NextMoveSkeleton />
        </section>

        {/* Momentum Strip */}
        <section aria-hidden="true">
          <MomentumStripSkeleton />
        </section>
        
      </div>
    </main>
  )
}
