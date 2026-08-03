import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const staffMetrics = {
  async getDashboardStaffRollup(workspaceId: string) {
    const cacheKey = `metrics:staff:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [
        totalStaff,
        activeStaff,
        todaySchedules
      ] = await Promise.all([
        tenantDb.teamMember.count({ where: { workspaceId } }),
        tenantDb.teamMember.count({ 
          where: { workspaceId, status: "active", roleLegacy: { in: ["professional", "owner"] } } 
        }),
        tenantDb.staffSchedule.findMany({
          where: { workspaceId, date: { gte: today, lt: tomorrow } },
          include: { staff: true }
        })
      ]);

      const staffOnDutyToday = todaySchedules.length;

      return {
        totalStaff,
        activeStaff,
        staffOnDutyToday,
        todaySchedules
      };
    });
  }
};
