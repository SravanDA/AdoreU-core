// AdoreU — Redis-backed Rate Limiter
// Replaces the previous in-memory Map implementation which did not persist
// across Vercel serverless invocations (different lambda = fresh process = reset state).
//
// Uses Redis INCR + EXPIRE — atomic fixed-window counter.
// This is the standard pattern for serverless rate limiting.

import { redis } from "./queue/redis"

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

export class RateLimiter {
  /**
   * Evaluates if a request should be rate-limited.
   * Uses a Redis-backed fixed-window counter (atomic INCR + EXPIRE).
   *
   * Survives serverless cold starts and multiple lambda instances.
   * Falls back to allow-all if Redis is unavailable to avoid blocking users.
   */
  static async check(
    identifier: string,
    limit: number = 10,
    windowSecs: number = 60
  ): Promise<RateLimitResult> {
    const key = `rl:${identifier}`
    const now = Date.now()
    const resetAt = now + windowSecs * 1000

    try {
      // Atomic increment
      const count = await redis.incr(key)

      // On first increment, set the expiry window
      if (count === 1) {
        await redis.expire(key, windowSecs)
      }

      // Get remaining TTL for accurate reset time
      const ttl = await redis.ttl(key)
      const reset = ttl > 0 ? now + ttl * 1000 : resetAt

      if (count > limit) {
        return { success: false, limit, remaining: 0, reset }
      }

      return { success: true, limit, remaining: Math.max(0, limit - count), reset }
    } catch (err) {
      // Redis unavailable — fail open to avoid blocking legitimate requests
      // Log the error but do not throw — rate limiting is a best-effort protection
      console.warn("[RateLimiter] Redis unavailable, allowing request:", (err as Error).message)
      return { success: true, limit, remaining: limit, reset: resetAt }
    }
  }

  /**
   * Execute the check and throw if rate limit is exceeded.
   */
  static async enforce(identifier: string, limit: number = 10, windowSecs: number = 60): Promise<void> {
    const result = await this.check(identifier, limit, windowSecs)
    if (!result.success) {
      throw new Error(`Rate limit exceeded. Try again in ${Math.ceil((result.reset - Date.now()) / 1000)}s.`)
    }
  }
}
