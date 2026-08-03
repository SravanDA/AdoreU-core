import { Queue } from 'bullmq';
import { redis } from './redis';

export const SCHEDULER_QUEUE_NAME = 'scheduled-jobs';

export const schedulerQueue = new Queue(SCHEDULER_QUEUE_NAME, {
  connection: redis as any,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false,
  },
});
