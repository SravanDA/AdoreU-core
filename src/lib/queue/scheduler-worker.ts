import { Worker, Job } from 'bullmq';
import { redis } from './redis';
import { SCHEDULER_QUEUE_NAME } from './scheduler-queue';
import { logger } from '../logger';
import { reminderHandlers } from '@/domains/scheduling/services/reminder.handlers';

const schedulerWorker = new Worker(
  SCHEDULER_QUEUE_NAME,
  async (job: Job) => {
    const jobName = job.name;
    const payload = job.data;
    
    logger.info(`[Scheduler Worker] Processing scheduled job: ${jobName}`);

    if (jobName.startsWith('reminder:')) {
      await reminderHandlers.handleReminderFired(payload);
    } else {
      logger.warn(`[Scheduler Worker] Unknown job type: ${jobName}`);
    }
  },
  {
    connection: redis as any,
    concurrency: 5,
  }
);

schedulerWorker.on('completed', (job) => {
  logger.info(`[Scheduler Worker] Job completed: ${job.name}`);
});

schedulerWorker.on('failed', (job, err) => {
  logger.error(`[Scheduler Worker] Job failed: ${job?.name}`, err);
});

export { schedulerWorker };
