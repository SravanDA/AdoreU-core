"use client"

import { TheFloorSkeleton } from "./zones/the-floor"
import { ClientsWidgetSkeleton } from "./zones/clients-widget"
import { ScheduleWidgetSkeleton } from "./zones/schedule-widget"
import { BookingEngagementWidgetSkeleton } from "./zones/booking-engagement-widget"
import { StatTileSkeleton } from "./zones/stat-tile"

export function OwnerTodaySkeleton() {
  return (
    <main 
      className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden bg-adu-background text-adu-text font-sans antialiased pb-20"
      aria-label="Loading Today..."
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 py-6 md:px-8 lg:py-8 space-y-6">
        
        {/* Header */}
        <div className="mb-8">
          <div className="w-64 h-10 rounded-lg adu-shimmer mb-2" />
          <div className="w-48 h-5 rounded-lg adu-shimmer" />
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 auto-rows-max">
          
          {/* Row 1 */}
          <div className="lg:col-span-3">
            <ClientsWidgetSkeleton className="h-[380px]" />
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-[20px] bg-adu-surface border border-adu-border h-[380px] adu-shimmer" />
          </div>
          <div className="lg:col-span-3">
            <ScheduleWidgetSkeleton className="h-[380px]" />
          </div>

          {/* Rows 2 & 3 */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-6 h-fit">
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
            <StatTileSkeleton />
          </div>

          <div className="lg:col-span-6">
            <BookingEngagementWidgetSkeleton />
          </div>

        </div>

        {/* The Floor */}
        <div className="mt-12 pt-8 border-t border-foreground/10">
          <h2 className="text-xl font-semibold mb-6 text-foreground/50">The Floor</h2>
          <TheFloorSkeleton />
        </div>
        
      </div>
    </main>
  )
}
