import { Suspense } from "react"
import { todayOrchestratorService } from "../services/today-orchestrator.service"
import { loadSession } from "@/lib/session"
import { isZoneError } from "../types/widget-registry.types"
import { TodayWidgetError } from "./today-error"
import type { DayPhase, PulseData, MissionData, MomentsData, FloorData } from "../types/owner-today.types"

// Signature & Architecture Components
import { TodayEnvironment } from "./signature/today-environment"
import { GlassCard } from "./signature/glass-card"
import { Odometer } from "./signature/odometer"
import { BreathingDot } from "./signature/breathing-dot"

// Autonomous Command Deck Zones
import { TodayPulseBar } from "./zones/today-pulse-bar"
import { TodayBriefing } from "./zones/today-briefing"
import { StationEfficiencyHUD } from "./zones/station-efficiency-hud"
import { RevenueRunwayDeck } from "./zones/revenue-runway-deck"
import { RevenueRecoverySentinel } from "./zones/revenue-recovery-sentinel"
import { GuestDelightRadar } from "./zones/guest-delight-radar"
import { TodayTimeline } from "./zones/today-timeline"
import { TodayWhisperStream } from "./zones/today-whisper-stream"
import { TodayDebrief } from "./zones/today-debrief"
import { ClientsWidget } from "./zones/clients-widget"
import { BookingEngagementWidget } from "./zones/booking-engagement-widget"
import { WeeklyAutopsyWidget } from "./zones/weekly-autopsy-widget"

interface OwnerTodayShellProps {
  branchId?: string
}

export async function OwnerTodayShell({ branchId }: OwnerTodayShellProps) {
  return (
    <main
      className="relative w-full min-h-screen text-foreground font-sans antialiased selection:bg-adu-neon/20 selection:text-adu-neon"
      aria-label="Today — Revenue & Operations Command Deck"
    >
      <Suspense fallback={<TodayCockpitSkeleton />}>
        <TodayCockpitLoader branchId={branchId} />
      </Suspense>
    </main>
  )
}

async function TodayCockpitLoader({ branchId }: { branchId?: string }) {
  const session = await loadSession()
  const workspaceId = session.workspace.id
  const userId = session.user.id
  const userName = session.user.fullName

  // Parallel data loading of all Today services
  const [pulseRes, missionRes, momentsRes, floorRes, whispersRes, statsRes, heatmapRes] =
    await Promise.all([
      todayOrchestratorService.getPulse(workspaceId, branchId).catch(() => null),
      todayOrchestratorService.getMission(workspaceId, userId, userName, branchId).catch(() => null),
      todayOrchestratorService.getMoments(workspaceId, branchId).catch(() => null),
      todayOrchestratorService.getFloor(workspaceId, branchId).catch(() => null),
      todayOrchestratorService.getWhispers(workspaceId).catch(() => [] as string[]),
      todayOrchestratorService.getClientStats(workspaceId).catch(() => null),
      todayOrchestratorService.getEngagementHeatmap(workspaceId, branchId).catch(() => null),
    ])

  const pulse: PulseData | null = pulseRes && !isZoneError(pulseRes) ? pulseRes : null
  const mission: MissionData | null = missionRes && !isZoneError(missionRes) ? missionRes : null
  const moments: MomentsData | null = momentsRes && !isZoneError(momentsRes) ? momentsRes : null
  const floor: FloorData | null = floorRes && !isZoneError(floorRes) ? floorRes : null
  const whispers = Array.isArray(whispersRes) ? whispersRes : []

  // Derive temporal day phase from mission or time of day
  const hour = new Date().getHours()
  let dayPhase: DayPhase = "active"
  if (mission?.dayArcData?.phase) {
    dayPhase = mission.dayArcData.phase
  } else if (hour < 12) {
    dayPhase = "morning"
  } else if (hour >= 18) {
    dayPhase = "closing"
  }

  return (
    <TodayEnvironment dayPhase={dayPhase}>
      {/* Sticky Pulse Bar with Live Velocity & Operational Beacon */}
      {pulse && (
        <TodayPulseBar
          revenueEarned={pulse.revenueEarned}
          scheduleServed={pulse.scheduleServed}
          scheduleTotal={pulse.scheduleTotal}
          status={pulse.status}
        />
      )}

      <div className="w-full max-w-[1400px] mx-auto px-4 py-6 md:px-8 space-y-8 pb-24">
        {/* Monday Weekly Autopsy Bar if enabled */}
        {session.features.revenuePulse && new Date().getDay() === 1 && (
          <div className="mb-2">
            <WeeklyAutopsyWidget />
          </div>
        )}

        {/* ─── TEMPORAL VIEWPORT ────────────────────────────────────────── */}

        {/* 1. MORNING PHASE */}
        {dayPhase === "morning" && (
          <div className="space-y-8">
            {/* Morning Briefing Hero */}
            {mission ? (
              <TodayBriefing mission={mission} />
            ) : (
              <div className="py-8">
                <h1 className="text-[28px] font-extralight text-foreground">
                  Good morning, {userName.split(" ")[0]}
                </h1>
                <p className="text-muted-foreground text-[14px] mt-1">Here is your operational forecast for today.</p>
              </div>
            )}

            {/* Quick KPI row */}
            {pulse && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <GlassCard className="p-5" hoverable>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Today's Revenue</span>
                  <div className="mt-2 text-[24px] font-light tracking-tight text-foreground">
                    <Odometer value={pulse.revenueEarned} prefix="₹" />
                  </div>
                  <span className="text-[12px] text-muted-foreground mt-1 block">
                    {pulse.scheduleServed} appointments billed
                  </span>
                </GlassCard>

                <GlassCard className="p-5" hoverable>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Scheduled</span>
                  <div className="mt-2 text-[24px] font-light tracking-tight text-foreground">
                    <Odometer value={pulse.scheduleTotal} />
                  </div>
                  <span className="text-[12px] text-muted-foreground mt-1 block">
                    {pulse.scheduleTotal - pulse.scheduleServed} remaining today
                  </span>
                </GlassCard>

                <GlassCard className="p-5" hoverable>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Capacity Value</span>
                  <div className="mt-2 text-[24px] font-light tracking-tight text-foreground">
                    <Odometer value={pulse.capacityRemaining} prefix="₹" />
                  </div>
                  <span className="text-[12px] text-muted-foreground mt-1 block">Open slot potential</span>
                </GlassCard>

                <GlassCard className="p-5" hoverable>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Operations</span>
                  <div className="mt-2 flex items-center gap-2">
                    <BreathingDot status={pulse.status === "healthy" ? "healthy" : pulse.status === "attention" ? "attention" : "critical"} size="md" />
                    <span className="text-[18px] font-medium text-foreground capitalize">
                      {pulse.status === "healthy" ? "On Track" : pulse.status === "attention" ? "Attention" : "At Risk"}
                    </span>
                  </div>
                  <span className="text-[12px] text-muted-foreground mt-1 block truncate">
                    {pulse.statusReason || "Schedule flowing normally"}
                  </span>
                </GlassCard>
              </div>
            )}

            {/* High-Density Live Station Efficiency Strip */}
            {floor && <StationEfficiencyHUD data={floor} />}

            {/* Revenue Recovery Sentinel */}
            <RevenueRecoverySentinel mission={mission} pulse={pulse} />

            {/* Guest Delight Radar */}
            <GuestDelightRadar moments={moments} />

            {/* Timeline & Schedule breakdown */}
            {pulse && pulse.upcoming.length > 0 && (
              <TodayTimeline appointments={pulse.upcoming} />
            )}
          </div>
        )}

        {/* 2. ACTIVE PHASE (THE EXECUTIVE COMMAND DECK) */}
        {dayPhase === "active" && (
          <div className="space-y-8">
            {/* Top High-Density Station Efficiency Strip */}
            {floor && <StationEfficiencyHUD data={floor} />}

            {/* Core Hero: Revenue Runway & Pacing Velocity Deck */}
            {pulse ? (
              <RevenueRunwayDeck pulse={pulse} />
            ) : (
              <TodayWidgetError widgetName="Revenue Runway" />
            )}

            {/* Yield Sentinel & Revenue Recovery Engine */}
            <RevenueRecoverySentinel mission={mission} pulse={pulse} />

            {/* Guest Intelligence & Retention Radar */}
            <GuestDelightRadar moments={moments} />

            {/* Diagnostics Grid: Timeline + Clients & Heatmap */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 flex flex-col">
                {pulse ? (
                  <TodayTimeline appointments={pulse.upcoming} className="flex-1" />
                ) : (
                  <GlassCard className="p-6 text-[13px] text-zinc-400">Schedule up to date</GlassCard>
                )}
              </div>

              <div className="lg:col-span-6 flex flex-col gap-6">
                {statsRes && <ClientsWidget data={statsRes} className="flex-1" />}
                {heatmapRes && <BookingEngagementWidget data={heatmapRes} className="flex-1" />}
              </div>
            </div>
          </div>
        )}

        {/* 3. CLOSING PHASE */}
        {dayPhase === "closing" && (
          <div className="space-y-8">
            {/* Closing Debrief Hero */}
            {mission && pulse ? (
              <TodayDebrief mission={mission} pulse={pulse} />
            ) : (
              <div className="py-8">
                <h1 className="text-[28px] font-extralight text-foreground">
                  Good evening, {userName.split(" ")[0]}
                </h1>
                <p className="text-muted-foreground text-[14px]">The day is coming to a close.</p>
              </div>
            )}

            {/* Station HUD in closing state */}
            {floor && <StationEfficiencyHUD data={floor} />}
          </div>
        )}

        {/* Ambient Whisper Stream at bottom */}
        {whispers.length > 0 && (
          <div className="pt-4">
            <TodayWhisperStream whispers={whispers} />
          </div>
        )}
      </div>
    </TodayEnvironment>
  )
}

function TodayCockpitSkeleton() {
  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 py-8 md:px-8 space-y-8 animate-pulse">
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="w-64 h-8 bg-muted/60 rounded-xl" />
        <div className="w-96 h-4 bg-muted/30 rounded-lg" />
      </div>

      {/* KPI row skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-card border border-border/40" />
        ))}
      </div>

      {/* Main hero block skeleton */}
      <div className="h-72 rounded-2xl bg-card border border-border/40" />

      {/* Secondary grid skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 rounded-2xl bg-card border border-border/40" />
        <div className="h-64 rounded-2xl bg-card border border-border/40" />
      </div>
    </div>
  )
}
