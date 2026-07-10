import { redis } from '../queue/redis';

/**
 * Executes a fetcher function and caches the result in Redis with a given TTL.
 * Ideal for expensive dashboard queries.
 */
export async function withMetricsCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  let cached: string | null = null;
  try {
    cached = await redis.get(key);
  } catch (e) {
    console.warn(`[MetricsCache] Redis get failed for key: ${key}`);
  }

  if (cached) {
    try {
      return JSON.parse(cached) as T;
    } catch (e) {
      console.warn(`[MetricsCache] Failed to parse cache for key: ${key}`);
      // Fall through to fetcher if parse fails
    }
  }

  const result = await fetcher();
  
  // Cache the result in the background so we don't block the return
  redis.setex(key, ttlSeconds, JSON.stringify(result)).catch(err => {
    console.error(`[MetricsCache] Failed to set cache for key: ${key}`, err);
  });

  return result;
}
