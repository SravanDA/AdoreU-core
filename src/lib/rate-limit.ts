import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Fallback logic for Edge middleware environment
// Vercel / Upstash requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
let redisClient: Redis;
try {
  redisClient = Redis.fromEnv();
} catch (e) {
  // Mock client if UPSTASH_REDIS_REST_URL is missing to avoid crashing
  redisClient = {
    sadd: async () => 1,
    eval: async () => [0, 100, 0, 0],
  } as any;
  console.warn("Upstash Redis not configured. Rate limiting is running in bypass mode.");
}

/**
 * Global API rate limiter - 100 requests per 10 seconds per IP
 */
export const apiLimiter = new Ratelimit({
  redis: redisClient,
  limiter: Ratelimit.slidingWindow(100, "10 s"),
  analytics: true,
  prefix: "adoreu:ratelimit:api",
});

/**
 * Strict authentication limiter - 5 attempts per minute per IP
 */
export const authLimiter = new Ratelimit({
  redis: redisClient,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
  prefix: "adoreu:ratelimit:auth",
});

/**
 * AI features limiter - 20 generations per minute per User ID
 */
export const aiLimiter = new Ratelimit({
  redis: redisClient,
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  analytics: true,
  prefix: "adoreu:ratelimit:ai",
});
