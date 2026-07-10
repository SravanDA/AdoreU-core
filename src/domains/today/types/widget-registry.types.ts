// AdoreU — Today Domain: Widget Registry Types
// Owner: today domain
// Rule: Widget definitions drive the shell. Never hardcode widget references in the shell.
// To add a future widget: add an entry to today-widget-registry.ts only.

import type React from "react"

// ─── IDs ─────────────────────────────────────────────────────────────────────

export type WidgetId =
  | "pulse"
  | "mission"
  | "snapshot"
  | "moments"
  | "floor"
// Future (do not activate without feature flag):
// | "cash" | "inventory" | "queue" | "announcements" | "emergency_alerts"

export type DayPhase = "morning" | "active" | "closing"

// ─── Refresh Strategy ────────────────────────────────────────────────────────

export type RefreshStrategy =
  | { type: "cache"; ttlSeconds: number; tag: string }
  | { type: "realtime"; channel: string }
  | { type: "static" } // Content doesn't change within the session

// ─── Widget Definition ───────────────────────────────────────────────────────

export interface WidgetDefinition<TData = any> {
  /** Unique stable ID. Never rename after release. Changing this is a breaking change. */
  id: WidgetId

  /** Human-readable name for admin UI, logs, and aria-labels */
  name: string

  /** One sentence. What this widget does for the owner. */
  purpose: string

  /** Domain that owns this widget's server-side computation */
  owner: string

  /** Which domain table(s) this widget reads from (for documentation and audit) */
  dataOwner: string

  /** The server action that loads this widget's data */
  api: string

  /** The repository files this widget's service calls */
  repositories: string[]

  /** Role permissions required to see this widget. Empty = all authenticated owners. */
  requiredPermissions: string[]

  /**
   * Feature flag key that gates this widget.
   * Must be checked against the workspace's FeatureFlag table.
   * Default: if flag does not exist, widget is SHOWN (for core widgets) or HIDDEN (for future widgets).
   */
  featureFlagKey: string

  /**
   * Whether this widget is shown by default when its feature flag doesn't exist in the DB.
   * Core widgets: true. Future/premium widgets: false.
   */
  defaultEnabled: boolean

  /** How this widget's data refreshes */
  refreshStrategy: RefreshStrategy

  /** Cache tag for revalidateTag() calls on mutation (only for cache strategy) */
  cacheTag?: string

  /** Widget IDs this widget depends on (for ordering guarantee) */
  dependencies: WidgetId[]

  /** The React component for the fully loaded, happy-path state */
  component: React.ComponentType<{ data: any; phase: DayPhase }>

  /** The React component for the loading/skeleton state */
  loadingComponent: React.ComponentType

  /** The React component when zone data is empty (valid, not an error) */
  emptyComponent: React.ComponentType

  /**
   * The React component when the zone data fetch failed.
   * Receives a `retry` function to trigger a page refresh.
   */
  errorComponent: React.ComponentType<{ retry: () => void }>

  /**
   * Optional: The React component when partial data is available but not complete.
   * Used for graceful degradation (e.g., mission zone missing one data source).
   */
  degradedComponent?: React.ComponentType<{ partialData: Partial<TData> }>

  /**
   * Optional: Shown when the device is offline and no cached data is available.
   * Falls back to errorComponent if not provided.
   */
  offlineComponent?: React.ComponentType

  /**
   * All analytics events this widget emits.
   * For documentation, audit, and future BI signal discovery.
   */
  analyticsEvents: string[]

  /**
   * Schema version. Increment when TData shape changes.
   * Used to detect stale cached data after deployments.
   */
  version: number

  /**
   * Vertical render order in the shell (0 = topmost).
   * Shell sorts by this value before rendering.
   */
  order: number
}

// ─── Registry Error ───────────────────────────────────────────────────────────

/** Returned by orchestrator when a zone fails. Widget checks for this pattern. */
export interface ZoneError {
  _error: string
}

export function isZoneError(value: unknown): value is ZoneError {
  return (
    typeof value === "object" &&
    value !== null &&
    "_error" in value &&
    typeof (value as ZoneError)._error === "string"
  )
}
