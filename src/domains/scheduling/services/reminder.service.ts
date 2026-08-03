import { schedulerQueue } from '@/lib/queue/scheduler-queue';
import { db } from '@/lib/db';
import { logger } from '@/lib/logger';

export const reminderService = {
  async scheduleReminders(workspaceId: string, appointmentId: string, startsAt: Date, customerId?: string) {
    // We schedule for 24h, 2h, and 30m before
    const timeToEvent = new Date(startsAt).getTime() - Date.now();
    const intervals = [
      { type: '24h', ms: 24 * 60 * 60 * 1000 },
      { type: '2h', ms: 2 * 60 * 60 * 1000 },
      { type: '30m', ms: 30 * 60 * 1000 }
    ];

    for (const interval of intervals) {
      const delay = timeToEvent - interval.ms;
      if (delay > 0) {
        try {
          await schedulerQueue.add(
            `reminder:${interval.type}`,
            { workspaceId, appointmentId, reminderType: interval.type },
            { delay, jobId: `reminder:${appointmentId}:${interval.type}` }
          );
        } catch (error) {
          logger.error(`Failed to schedule reminder ${interval.type} for appointment ${appointmentId}`, error);
        }
      }
    }
  },

  async cancelReminders(appointmentId: string) {
    const jobIds = [`reminder:${appointmentId}:24h`, `reminder:${appointmentId}:2h`, `reminder:${appointmentId}:30m`];
    for (const id of jobIds) {
      try {
        const job = await schedulerQueue.getJob(id);
        if (job) {
          await job.remove();
        }
      } catch (error) {
        logger.error(`Failed to cancel reminder job ${id}`, error);
      }
    }
  }
};
