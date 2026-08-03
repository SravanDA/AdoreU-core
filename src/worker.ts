import { Worker, Job } from 'bullmq';
import { redis } from './lib/queue/redis';
import { EVENT_QUEUE_NAME, eventQueue } from './lib/queue/event-queue';
import { eventBus, type BaseDomainEvent } from './lib/events';
import { db } from './lib/db';
import { logger } from './lib/logger';
import * as Sentry from '@sentry/node';

// Initialize Sentry for the worker process
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.VERCEL_ENV || 'development',
    tracesSampleRate: 0.1,
  });
}

// Ensure all handlers are loaded and registered into the eventBus Map
import './lib/events.init';
import { schedulerWorker } from './lib/queue/scheduler-worker';

const worker = new Worker(
  EVENT_QUEUE_NAME,
  async (job: Job) => {
    const eventType = job.name;
    const payload = job.data as BaseDomainEvent;

    console.log(`[Worker] Processing event: ${eventType} (${job.id})`);

    // 1. Event persistence is handled by publishEvent() in events.ts (source of truth).
    // ponytail: the worker previously duplicated this write, creating 2 rows per event.
    // The worker's job is strictly to dispatch to registered handlers.


    // 2. Dispatch to registered handlers — use allSettled so one failure doesn't block others
    const handlers = eventBus.getHandlers(eventType);
    if (!handlers || handlers.size === 0) {
      console.log(`[Worker] No handlers registered for ${eventType}`);
      return;
    }

    const handlerPromises = [...handlers].map(handler => {
      try {
        const result = handler(payload);
        return result instanceof Promise ? result : Promise.resolve();
      } catch (error) {
        return Promise.reject(error);
      }
    });

    const results = await Promise.allSettled(handlerPromises);
    const failures = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');

    if (failures.length > 0) {
      failures.forEach((f, i) => {
        console.error(`[Worker] Handler ${i + 1} failed for ${eventType}:`, f.reason);
      });
      // Re-throw so BullMQ retries the job — all handlers will run again on retry
      throw new Error(`${failures.length} handler(s) failed for event: ${eventType}`);
    }
  },
  {
    connection: redis as any,
    concurrency: 5, // Process up to 5 events concurrently
  }
);

worker.on('completed', (job) => {
  logger.info('[Worker] Job completed', { entityType: job.name, entityId: job.id });
});

worker.on('failed', async (job, err) => {
  logger.error(`[Worker] Job failed: ${job?.name} (${job?.id})`, err, {
    jobData: job?.data
  });
  
  if (process.env.SENTRY_DSN) {
    Sentry.captureException(err, {
      tags: { 
        eventType: job?.name, 
        workspaceId: (job?.data as any)?.workspaceId 
      },
      extra: {
        jobId: job?.id,
        attemptsMade: job?.attemptsMade
      }
    });
  }
});

// Queue health monitor — logs queue depth every 60 seconds
// Alerts when failed job count exceeds threshold (DLQ pressure)
const QUEUE_ALERT_THRESHOLD = 50;
setInterval(async () => {
  try {
    const counts = await eventQueue.getJobCounts('active', 'waiting', 'failed', 'delayed');
    logger.info('[Worker] Queue health', { ...counts });
    if ((counts.failed ?? 0) > QUEUE_ALERT_THRESHOLD) {
      logger.error('[Worker] ALERT: High failed job count — possible DLQ pressure', null, {
        failedCount: counts.failed,
        threshold: QUEUE_ALERT_THRESHOLD,
      });
    }
  } catch (e) {
    logger.warn('[Worker] Could not fetch queue counts', { error: String(e) });
  }
}, 60_000);

logger.info('[Worker] BullMQ worker started for domain-events');

// Handle graceful shutdown
const shutdown = async () => {
  console.log('[Worker] Shutting down worker...');
  await worker.close();
  await schedulerWorker.close();
  await redis.quit();
  process.exit(0);
};

process.on('uncaughtException', (err) => {
  console.error('[Worker] Uncaught Exception:', err);
  shutdown().catch(() => process.exit(1));
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Worker] Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
