// AdoreU — Today Domain: Widget Registry
// Owner: today domain
// Rule: This is the ONLY place a widget is registered. The shell reads this file.
//       Never modify the shell to add a widget.

import type { WidgetDefinition, WidgetId } from "../types/widget-registry.types"
import { TodayWidgetError } from "../components/today-error"

// Import Zones
import { VitalSigns, VitalSignsSkeleton, VitalSignsEmpty } from "../components/zones/vital-signs"
import { TheFloor, TheFloorSkeleton, TheFloorEmpty } from "../components/zones/the-floor"
import { NextMove, NextMoveSkeleton, NextMoveEmpty } from "../components/zones/next-move"
import { MomentumStrip, MomentumStripSkeleton, MomentumStripEmpty } from "../components/zones/momentum-strip"

/**
 * The master registry of all Today zones.
 * In V3, the shell hardcodes the layout, but the registry retains metadata for analytics and feature flags.
 */
export const todayWidgetRegistry: WidgetDefinition<any>[] = [
  {
    id: "pulse", // Keeping ID for compatibility
    name: "Vital Signs",
    purpose: "Ambient operational awareness: health, pace, whispers.",
    owner: "today",
    dataOwner: "Appointment, Invoice, WorkingHour, Intelligence",
    api: "getPulse, getFloor, getMission, getWhispers",
    repositories: ["today-appointment.repository", "today-invoice.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_pulse",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: [],
    component: VitalSigns as any,
    loadingComponent: VitalSignsSkeleton,
    emptyComponent: VitalSignsEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="Vital Signs" {...props} />,
    analyticsEvents: ["TODAY_LOADED"],
    version: 3,
    order: 0,
  },
  {
    id: "floor",
    name: "The Floor",
    purpose: "Live operational status: who is in the chair, who is waiting, who is next.",
    owner: "today",
    dataOwner: "Appointment, TeamMember",
    api: "getFloor",
    repositories: ["today-appointment.repository", "today-team.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_floor",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: [],
    component: TheFloor as any,
    loadingComponent: TheFloorSkeleton,
    emptyComponent: TheFloorEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="The Floor" {...props} />,
    analyticsEvents: ["FLOOR_PROGRESS_VIEWED"],
    version: 3,
    order: 1,
  },
  {
    id: "mission",
    name: "Next Move",
    purpose: "The One Thing: the highest-impact action the owner should do right now.",
    owner: "today",
    dataOwner: "CustomersAtRisk, CustomerEntitlement, Appointment",
    api: "getMission",
    repositories: ["today-customer.repository", "snoozed-action.repository", "dismissed-action.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_mission",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: [],
    component: NextMove as any,
    loadingComponent: NextMoveSkeleton,
    emptyComponent: NextMoveEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="Next Move" {...props} />,
    analyticsEvents: ["MISSION_ACTION_VIEWED", "ACTION_INTENT_RECORDED", "ACTION_COMPLETED", "ACTION_SNOOZED", "ACTION_DISMISSED"],
    version: 3,
    order: 2,
  },
  {
    id: "snapshot",
    name: "Momentum",
    purpose: "Operational timeline and revenue summary.",
    owner: "today",
    dataOwner: "Appointment, Invoice",
    api: "getPulse, getMission",
    repositories: ["today-appointment.repository", "today-invoice.repository"],
    requiredPermissions: [],
    featureFlagKey: "today_widget_pulse",
    defaultEnabled: true,
    refreshStrategy: { type: "cache", ttlSeconds: 60, tag: "today" },
    cacheTag: "today",
    dependencies: [],
    component: MomentumStrip as any,
    loadingComponent: MomentumStripSkeleton,
    emptyComponent: MomentumStripEmpty,
    errorComponent: (props) => <TodayWidgetError widgetName="Momentum" {...props} />,
    analyticsEvents: [],
    version: 3,
    order: 3,
  }
]

export const getRegisteredWidgets = () =>
  todayWidgetRegistry.slice().sort((a, b) => a.order - b.order)

export const getWidgetById = (id: WidgetId) =>
  todayWidgetRegistry.find((w) => w.id === id)
