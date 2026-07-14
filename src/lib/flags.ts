import { redis } from "./queue/redis"
import { logger } from "./logger"

// Type-safe feature flags list
export type FeatureFlag = 
  | "ai-insights"
  | "pos-v2"
  | "advanced-scheduling"
  | "new-inventory-ui"

// Local memory cache to prevent hammering Redis on every render
const cache = new Map<string, { value: boolean; expires: number }>()
const CACHE_TTL_MS = 60000 // 1 minute local cache

/**
 * Checks if a feature flag is enabled globally.
 * Uses a Redis-backed boolean toggle with a 1-minute local memory cache.
 */
export async function isFeatureEnabled(flag: FeatureFlag, defaultValue: boolean = false): Promise<boolean> {
  const cacheKey = `ff:${flag}`
  const now = Date.now()

  // 1. Check local memory cache
  const cached = cache.get(cacheKey)
  if (cached && cached.expires > now) {
    return cached.value
  }

  // 2. Check Redis
  try {
    const value = await redis.get(cacheKey)
    if (value === null) {
      return defaultValue
    }
    
    const isEnabled = value === "true" || value === "1"
    
    // Update local cache
    cache.set(cacheKey, { value: isEnabled, expires: now + CACHE_TTL_MS })
    
    return isEnabled
  } catch (err) {
    logger.warn(`Failed to fetch feature flag '${flag}' from Redis`, { error: err })
    return defaultValue
  }
}

/**
 * Admin utility to toggle a feature flag globally
 */
export async function setFeatureFlag(flag: FeatureFlag, enabled: boolean): Promise<void> {
  const cacheKey = `ff:${flag}`
  await redis.set(cacheKey, enabled ? "true" : "false")
  
  // Invalidate local cache immediately on this instance
  cache.delete(cacheKey)
  
  logger.info(`Feature flag '${flag}' set to ${enabled}`, { entityType: "feature_flag", entityId: flag })
}
