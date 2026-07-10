import Redis from 'ioredis';

// Allow configuration via environment variables
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Ensure a singleton instance across hot reloads in development
const globalForRedis = global as unknown as { redis: Redis };

export const redis =
  globalForRedis.redis ||
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: null, // Required by BullMQ
  });

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis;
}

redis.on('error', (err) => {
  console.warn('[Redis] Connection error:', err.message);
});
