import { Suspense } from "react"
import { todayOrchestratorService } from "../services/today-orchestrator.service"
import { loadSession } from "@/lib/session"
import { isZoneError } from "../types/widget-registry.types"
import { TodayWidgetError } from "./today-error"

import { LiveFloor, LiveFloorSkeleton } from "./zones/live-floor"
import { ClientsWidget, ClientsWidgetSkeleton } from "./zones/clients-widget"
import { ScheduleWidget, ScheduleWidgetSkeleton } from "./zones/schedule-widget"
import { BookingEngagementWidget, BookingEngagementWidgetSkeleton } from "./zones/booking-engagement-widget"
import { PerformanceChartWidget, PerformanceChartWidgetSkeleton } from "./zones/performance-chart-widget"
import { WeeklyAutopsyWidget } from "./zones/weekly-autopsy-widget"
import ProgressMetricCard from "@/components/ui/progress-metric-card"
import { Users, IndianRupee, Clock, UserCheck } from "lucide-react"

interface OwnerTodayShellProps {
  branchId?: string
}

export async function OwnerTodayShell({ branchId }: OwnerTodayShellProps) {
  const session = await loadSession()

  return (
    <main 
      className="relative w-full bg-adu-background text-adu-text font-sans antialiased pb-20"
      aria-label="Today — Operations Cockpit"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 py-6 md:px-8 lg:py-8 space-y-6">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-medium tracking-tight text-adu-text mb-1.5">
            Good morning, {session.user.fullName.split(' ')[0]}.
          </h1>
          <p className="text-body text-adu-text-secondary">Here is your operations cockpit for today.</p>
        </div>

        {/* Revenue Pulse Autopsy - Top Row Full Width (if enabled and is Monday) */}
        {session.features.revenuePulse && new Date().getDay() === 1 && (
          <div className="mb-6">
            <WeeklyAutopsyWidget />
          </div>
        )}

        {/* Dashboard Grid */}
        <Suspense fallback={<DashboardGridSkeleton />}>
          <DashboardGridLoader branchId={branchId} />
        </Suspense>

        {/* The Floor */}
        <div className="mt-16">
          <h2 className="text-2xl font-medium tracking-tight text-adu-text mb-6">The Floor</h2>
          <Suspense fallback={<LiveFloorSkeleton />}>
            <TheFloorLoader branchId={branchId} />
          </Suspense>
        </div>
        
      </div>
    </main>
  )
}

function DashboardGridSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-max w-full">
      <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Placeholder skeleton for the 4 metric cards */}
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="min-h-[140px] w-full rounded-xl border border-border bg-card animate-pulse" />
        ))}
      </div>
      <div className="col-span-1">
        <PerformanceChartWidgetSkeleton />
      </div>
      <div className="col-span-1">
        <ScheduleWidgetSkeleton className="h-full min-h-[420px]" />
      </div>
      <div className="col-span-1">
        <BookingEngagementWidgetSkeleton />
      </div>
      <div className="col-span-1">
        <ClientsWidgetSkeleton className="h-full min-h-[380px]" />
      </div>
    </div>
  )
}

async function DashboardGridLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  const workspaceId = session.workspace.id

  const [stats, pulse, heatmap] = await Promise.all([
    todayOrchestratorService.getClientStats(workspaceId).catch(() => null),
    todayOrchestratorService.getPulse(workspaceId, branchId).catch(() => null),
    todayOrchestratorService.getEngagementHeatmap(workspaceId, branchId).catch(() => null),
  ])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-max w-full">
      
      {/* Row 1: High-Level KPIs */}
      <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {pulse && !isZoneError(pulse) ? (
          <>
            <ProgressMetricCard
              title="Revenue"
              total={`₹${pulse.revenueEarned.toLocaleString('en-IN')}`}
              trend={pulse.trends && pulse.trends.revenueChange >= 0 ? "up" : "down"}
              percent={`${Math.abs(pulse.trends?.revenueChange ?? 0).toFixed(1)}%`}
              showStats={false}
              size="sm"
            />
            <ProgressMetricCard
              title="Appointments"
              total={pulse.scheduleTotal.toString()}
              trend={pulse.trends && pulse.trends.appointmentsChange >= 0 ? "up" : "down"}
              percent={`${Math.abs(pulse.trends?.appointmentsChange ?? 0).toFixed(1)}%`}
              showStats={false}
              size="sm"
            />
            <ProgressMetricCard
              title="Served Rate"
              total={`${pulse.scheduleTotal > 0 ? Math.round((pulse.scheduleServed / pulse.scheduleTotal) * 100) : 0}%`}
              percent="0%"
              showStats={false}
              size="sm"
            />
            <ProgressMetricCard
              title="Show Rate"
              total={`${pulse.scheduleTotal > 0 ? Math.round((pulse.scheduleServed / pulse.scheduleTotal) * 100) : 100}%`}
              percent="0%"
              showStats={false}
              size="sm"
            />
          </>
        ) : (
          <div className="col-span-4">
            <TodayWidgetError widgetName="Stats" />
          </div>
        )}
      </div>

      {/* Row 2: Performance Chart & Schedule */}
      <div className="col-span-1">
        {pulse && !isZoneError(pulse) ? (
          <PerformanceChartWidget data={pulse.hourlyPerformance} />
        ) : (
          <TodayWidgetError widgetName="Performance Chart" />
        )}
      </div>
      <div className="col-span-1">
        {pulse && !isZoneError(pulse) ? (
          <ScheduleWidget upcoming={pulse.upcoming} className="min-h-[420px] h-full" />
        ) : (
          <TodayWidgetError widgetName="Schedule" />
        )}
      </div>

      {/* Row 3: Audience & Engagement */}
      <div className="col-span-1">
        {heatmap ? (
          <BookingEngagementWidget data={heatmap} />
        ) : (
          <TodayWidgetError widgetName="Engagement" />
        )}
      </div>
      <div className="col-span-1">
        {stats ? <ClientsWidget data={stats} className="h-full min-h-[380px]" /> : <TodayWidgetError widgetName="Clients" />}
      </div>

    </div>
  )
}

async function TheFloorLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  try {
    const [floor, pulse] = await Promise.all([
      todayOrchestratorService.getFloor(session.workspace.id, branchId),
      todayOrchestratorService.getPulse(session.workspace.id, branchId)
    ])
    
    if (isZoneError(floor)) return <TodayWidgetError widgetName="The Floor" />
    
    const revenue = !isZoneError(pulse) ? pulse.revenueEarned : 0
    return <LiveFloor data={floor} revenue={revenue} />
  } catch (e) {
    return <TodayWidgetError widgetName="The Floor" />
  }
}
