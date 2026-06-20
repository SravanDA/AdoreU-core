"use client"

// AdoreU — Owner Today View (REBUILT Phase 2)
// Design: Apple × Linear × Luxury Hospitality
// Emotion: Calm confidence. Owner opens at 8 AM and knows everything in 10 seconds.
// Layout: 5 sections, no scroll required at 1440px, no interpretation required.
// Loading: SSR-first. Structure is immediate. Sections reveal progressively.

import { useState } from "react"
import { useWorkspace } from "@/lib/workspace-context"
import type { OwnerTodayDashboard } from "@/domains/intelligence/types/owner-intelligence.types"
import type { ScoredOpportunity } from "@/domains/intelligence/types/action-engine.types"

// Components
import { MetricCard } from "./metric-card"
import { PriorityCard } from "./priority-card"
import { OpportunitiesPanel } from "./opportunities-panel"
import { GlancePanel } from "./glance-panel"
import { SignalRow } from "./signal-list"
import { UpcomingTimeline } from "./upcoming-timeline"
import { OneThing } from "./one-thing"
import { OpportunityDetailSheet } from "./opportunity-detail-sheet"

// Icons for metric cards
import { Activity, Calendar, Users, Star } from "lucide-react"

// ─── Greeting ─────────────────────────────────────────────────

function getGreeting(name: string): string {
  const hour = new Date().getHours()
  const first = name.split(" ")[0]
  if (hour < 12) return `Good morning, ${first} 👋`
  if (hour < 17) return `Good afternoon, ${first} 👋`
  return `Good evening, ${first} 👋`
}

// ─── Main View ────────────────────────────────────────────────

interface OwnerTodayViewProps {
  initialData: OwnerTodayDashboard
}

export function OwnerTodayView({ initialData }: OwnerTodayViewProps) {
  const { user, workspace } = useWorkspace()
  const [data, setData] = useState<OwnerTodayDashboard>(initialData)
  const [selectedOpp, setSelectedOpp] = useState<ScoredOpportunity | null>(null)

  const greeting = getGreeting(user.fullName)

  // Handlers
  const handleActionClick = (opp: ScoredOpportunity) => {
    setSelectedOpp(opp)
  }

  const handleDismiss = (id: string) => {
    setData({
      ...data,
      oneThing: data.oneThing?.id === id ? null : data.oneThing,
      opportunities: data.opportunities.filter(o => o.id !== id)
    })
    setSelectedOpp(null)
  }

  const handleActionComplete = (id: string) => {
    handleDismiss(id)
  }

  return (
    <div className="w-full flex flex-col">

      {/* SECTION 1: Welcome Header */}
      <div className="adu-reveal adu-delay-0 p-8 md:p-12 border-b border-white/[0.08]">
        <h1 className="text-[28px] text-white font-medium tracking-tight">
          {greeting}
        </h1>
        <p className="text-[14px] text-adu-text-secondary mt-1">
          Here's what's happening at {workspace.name} today.
        </p>
      </div>

      {/* SECTION 2: One Thing */}
      <div className="adu-reveal adu-delay-1 border-b border-white/[0.08] flex flex-col md:flex-row">
        <div className="w-full md:w-[200px] p-6 border-b md:border-b-0 md:border-r border-white/[0.08] shrink-0 bg-white/[0.02]">
          <span className="text-[10px] text-adu-text-secondary uppercase tracking-widest font-bold">
            The One Thing
          </span>
        </div>
        <div className="w-full">
          <OneThing opportunity={data.oneThing} onActionClick={handleActionClick} />
        </div>
      </div>

      {/* SECTION 3: Metrics Row */}
      <div className="adu-reveal adu-delay-2 border-b border-white/[0.08]">
        <div className="grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
          <MetricCard
            data={data.metrics.businessHealth}
            icon={<Activity className="w-4 h-4" />}
            sparklineColor={
              data.metrics.businessHealth.score >= 75 ? "#4ADE80" : "#F87171"
            }
          />
          <MetricCard
            data={data.metrics.todayRevenue}
            sparklineColor="#C2DBE9"
          />
          <MetricCard
            data={data.metrics.appointmentsToday}
            icon={<Calendar className="w-4 h-4" />}
            sparklineColor="#C9CAEF"
          />
          <MetricCard
            data={data.metrics.walkIns}
            icon={<Users className="w-4 h-4" />}
            sparklineColor="#CFDDDB"
          />
          <MetricCard
            data={data.metrics.avgRating}
            icon={<Star className="w-4 h-4" />}
            sparklineColor="#E4CDED"
          />
        </div>
      </div>

      {/* SECTION 4: Priority + Opportunities + Glance */}
      <div className="adu-reveal adu-delay-3 border-b border-white/[0.08]">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/[0.08]">
          <PriorityCard customer={data.priority} />
          <OpportunitiesPanel opportunities={data.opportunities} onActionClick={handleActionClick} />
          <GlancePanel items={data.glance} />
        </div>
      </div>

      {/* SECTION 5: Business Signals */}
      <div className="adu-reveal adu-delay-4 border-b border-white/[0.08]">
        <SignalRow signals={data.signals} />
      </div>

      {/* SECTION 6: Upcoming Timeline */}
      <div className="adu-reveal adu-delay-5 border-b border-white/[0.08]">
        <UpcomingTimeline appointments={data.upcoming} />
      </div>

      <OpportunityDetailSheet
        open={!!selectedOpp}
        onOpenChange={(open) => !open && setSelectedOpp(null)}
        opportunity={selectedOpp}
        onDismiss={handleDismiss}
        onActionComplete={handleActionComplete}
      />
    </div>
  )
}

