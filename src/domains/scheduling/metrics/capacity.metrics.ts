import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const capacityMetrics = {
  async getDashboardCapacityRollup(workspaceId: string) {
    const cacheKey = `metrics:capacity:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);

      const [
        todayAppointments,
        next7DaysAppointments,
        last7DaysAppointments,
        activeStaff
      ] = await Promise.all([
        tenantDb.appointment.findMany({
          where: { 
            status: { notIn: ["cancelled", "no_show"] }, 
            startsAt: { gte: today, lt: tomorrow } 
          },
        }),
        tenantDb.appointment.findMany({
          where: { 
            status: { notIn: ["cancelled", "no_show"] }, 
            startsAt: { gte: today, lt: nextWeek } 
          },
        }),
        tenantDb.appointment.findMany({
          where: { 
            status: { notIn: ["cancelled", "no_show"] }, 
            startsAt: { gte: sevenDaysAgo, lt: today } 
          },
        }),
        tenantDb.teamMember.count({
          where: { status: "active", roleLegacy: { in: ["professional", "owner"] } }
        })
      ]);

      const staffCapacity = Math.max(activeStaff, 1);
      const totalMinutesToday = 8 * 60 * staffCapacity; // Heuristic: 8 hours per staff
      const bookedMinutesToday = todayAppointments.reduce((sum, appt) => sum + (appt.estimatedDurationMinutes || 60), 0);
      
      const totalMinutesNext7Days = 8 * 60 * staffCapacity * 7;
      const bookedMinutesNext7Days = next7DaysAppointments.reduce((sum, appt) => sum + (appt.estimatedDurationMinutes || 60), 0);
      
      const totalMinutesLast7Days = 8 * 60 * staffCapacity * 7;
      const bookedMinutesLast7Days = last7DaysAppointments.reduce((sum, appt) => sum + (appt.estimatedDurationMinutes || 60), 0);

      return {
        today: {
          totalMinutes: totalMinutesToday,
          bookedMinutes: bookedMinutesToday,
          utilizationPercentage: totalMinutesToday > 0 ? (bookedMinutesToday / totalMinutesToday) * 100 : 0
        },
        next7Days: {
          totalMinutes: totalMinutesNext7Days,
          bookedMinutes: bookedMinutesNext7Days,
          utilizationPercentage: totalMinutesNext7Days > 0 ? (bookedMinutesNext7Days / totalMinutesNext7Days) * 100 : 0
        },
        last7Days: {
          totalMinutes: totalMinutesLast7Days,
          bookedMinutes: bookedMinutesLast7Days,
          utilizationPercentage: totalMinutesLast7Days > 0 ? (bookedMinutesLast7Days / totalMinutesLast7Days) * 100 : 0
        },
        activeStaff
      };
    });
  }
};
