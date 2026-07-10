// AdoreU — Today Domain: Widget Registry
// Owner: today domain
// Rule: This is the ONLY place a widget is registered. The shell reads this file.
//       Never modify the shell to add a widget.

import type { WidgetDefinition, WidgetId } from "../types/widget-registry.types"
import { TodayWidgetError } from "../components/today-error"

// Import Pulse
import { PulseStrip, PulseSkeleton } from "../components/pulse-strip"

// Import Mission
import { MissionZone, MissionSkeleton, MissionEmpty } from "../components/mission-zone"

// Import Moments
import { MomentsStream, MomentsSkeleton, MomentsEmpty } from "../components/moments-stream"

// Import Snapshot
import { BusinessSnapshot, SnapshotSkeleton, SnapshotEmpty } from "../components/business-snapshot"

// Import Floor
import { FloorStatus, FloorSkeleton, FloorEmpty } from "../components/floor-status"

/**
 * The master registry of all Today widgets.
 * The shell component simply iterates over this array.
 */
export const todayWidgetRegistry: WidgetDefinition[] = [
  {
    id: "pulse",
    name: "The Pulse",
    purpose: "Ambient operational awareness: health, revenue, schedule progress, next gap.",
    owner: "today",
    dataOwner: "Appointment, Invoice, WorkingHour",
    api: "getOwnerTodayAction → pulse zone",
    repositories: ["today-appointment.repository", "today-invoice.repository", "today-workspace.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_pulse",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: [],
    component: PulseStrip,
    loadingComponent: PulseSkeleton,
    emptyComponent: PulseSkeleton, // Pulse is never truly empty, just shows zeros
    errorComponent: (props) => <TodayWidgetError widgetName="The Pulse" {...props} />,
    analyticsEvents: ["TODAY_LOADED"],
    version: 1,
    order: 0,
  },
  {
    id: "mission",
    name: "The Mission",
    purpose: "The One Thing: the highest-impact action the owner should do right now.",
    owner: "today",
    dataOwner: "CustomersAtRisk, CustomerEntitlement, Appointment",
    api: "getOwnerTodayAction → mission zone",
    repositories: ["today-customer.repository", "snoozed-action.repository", "dismissed-action.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_mission",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: ["pulse"],
    component: MissionZone,
    loadingComponent: MissionSkeleton,
    emptyComponent: MissionEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="The Mission" {...props} />,
    analyticsEvents: ["MISSION_ACTION_VIEWED", "ACTION_INTENT_RECORDED", "ACTION_COMPLETED", "ACTION_SNOOZED", "ACTION_DISMISSED"],
    version: 1,
    order: 1,
  },
  {
    id: "snapshot",
    name: "Business Snapshot",
    purpose: "Operational clarity tiles: pace, capacity, schedule, and next gap.",
    owner: "today",
    dataOwner: "Appointment, Invoice",
    api: "getOwnerTodayAction → pulse zone (reused)",
    repositories: ["today-appointment.repository", "today-invoice.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_pulse",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: ["mission"],
    component: BusinessSnapshot,
    loadingComponent: SnapshotSkeleton,
    emptyComponent: SnapshotEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="Business Snapshot" {...props} />,
    analyticsEvents: [],
    version: 1,
    order: 2,
  },
  {
    id: "floor",
    name: "The Floor",
    purpose: "Live operational status: who is in the chair, who is waiting, who is next.",
    owner: "today",
    dataOwner: "Appointment, TeamMember",
    api: "getOwnerTodayAction → floor zone",
    repositories: ["today-appointment.repository", "today-team.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_floor",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: ["snapshot"],
    component: FloorStatus,
    loadingComponent: FloorSkeleton,
    emptyComponent: FloorEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="The Floor" {...props} />,
    analyticsEvents: ["FLOOR_PROGRESS_VIEWED"],
    version: 1,
    order: 3,
  },
  {
    id: "moments",
    name: "Today's Moments",
    purpose: "The people and opportunities making today special.",
    owner: "today",
    dataOwner: "Appointment, Customer",
    api: "getOwnerTodayAction → moments zone",
    repositories: ["today-appointment.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_moments",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: ["floor"],
    component: MomentsStream,
    loadingComponent: MomentsSkeleton,
    emptyComponent: MomentsEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="Opportunities" {...props} />,
    analyticsEvents: ["MOMENT_PREPARED", "CUSTOMER_CONTACTED"],
    version: 1,
    order: 4,
  },
]

// ─── Registry Accessors ───────────────────────────────────────────────────────

export const getRegisteredWidgets = () =>
  todayWidgetRegistry.slice().sort((a, b) => a.order - b.order)

export const getWidgetById = (id: WidgetId) =>
  todayWidgetRegistry.find((w) => w.id === id)
