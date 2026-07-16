import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const isConfigured = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

if (!isConfigured) {
  console.warn("Upstash Redis not configured. Rate limiting is running in bypass mode.");
}

function createMockLimiter() {
  return {
    limit: async () => ({ success: true, limit: 100, remaining: 99, reset: Date.now() + 10000 }),
  } as any;
}

/**
 * Global API rate limiter - 100 requests per 10 seconds per IP
 */
export const apiLimiter = isConfigured
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(100, "10 s"),
      analytics: true,
      prefix: "adoreu:ratelimit:api",
    })
  : createMockLimiter();

/**
 * Strict authentication limiter - 5 attempts per minute per IP
 */
export const authLimiter = isConfigured
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(5, "1 m"),
      analytics: true,
      prefix: "adoreu:ratelimit:auth",
    })
  : createMockLimiter();

/**
 * AI features limiter - 20 generations per minute per User ID
 */
export const aiLimiter = isConfigured
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(20, "1 m"),
      analytics: true,
      prefix: "adoreu:ratelimit:ai",
    })
  : createMockLimiter();
