import { Queue } from 'bullmq';
import { redis } from './redis';

export const EVENT_QUEUE_NAME = 'domain-events';

// Initialize the queue to send events to
export const eventQueue = new Queue(EVENT_QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: true, // Keep Redis memory clean
    removeOnFail: false,    // Keep failed jobs for inspection/dead-lettering
  },
});
