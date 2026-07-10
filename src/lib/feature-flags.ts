// AdoreU — Feature Flags
// Reads workspace-scoped feature flags from the FeatureFlag model.
// The FeatureFlag model exists in the schema but was never read in production paths.
//
// Usage:
//   const enabled = await isFeatureEnabled(workspaceId, "ai_recommendations")
//   if (enabled) { ... }

import { db } from "./db"

/**
 * Check if a feature flag is enabled for a specific workspace.
 *
 * Returns false if the flag does not exist (safe default — new flags are opt-in).
 * Results are NOT cached — use sparingly in hot paths.
 *
 * @param workspaceId - The workspace to check the flag for
 * @param key - The feature flag key (e.g. "ai_recommendations", "beta_checkout")
 */
export async function isFeatureEnabled(workspaceId: string, key: string): Promise<boolean> {
  try {
    const ff = await db.featureFlag.findFirst({
      where: { workspaceId, key },
      select: { enabled: true },
    })
    return ff?.enabled ?? false
  } catch {
    // On DB error, default to false — do not let flag reads break the application
    return false
  }
}

/**
 * Get all enabled feature flag keys for a workspace.
 * Useful for passing feature state to client components.
 */
export async function getEnabledFlags(workspaceId: string): Promise<string[]> {
  try {
    const flags = await db.featureFlag.findMany({
      where: { workspaceId, enabled: true },
      select: { key: true },
    })
    return flags.map(f => f.key)
  } catch {
    return []
  }
}
