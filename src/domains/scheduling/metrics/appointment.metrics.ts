import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const appointmentMetrics = {
  async getDashboardAppointmentRollup(workspaceId: string) {
    const cacheKey = `metrics:appointment:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 30, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const fourteenDaysAgo = new Date(today);
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

      const [
        todayAppointments,
        last7DaysNoShows,
        last14DaysNoShows,
        apptLast7,
        allFutureAppts,
        last7AppointmentsCount,
        teamMembers,
        todayWorkingHour,
      ] = await Promise.all([
        tenantDb.appointment.findMany({
          where: {
            startsAt: { gte: today, lt: tomorrow },
            deletedAt: null,
            status: { notIn: ["cancelled", "no_show"] },
          },
          include: {
            customer: {
              select: { id: true, fullName: true, isVip: true, phone: true, lastVisitDate: true, totalVisits: true, lifetimeValue: true, dateOfBirth: true, createdAt: true },
            },
            primaryStaff: { select: { id: true, fullName: true, avatarUrl: true } },
            appointmentServices: { include: { service: { select: { id: true, name: true } } } },
          },
          orderBy: { startsAt: "asc" },
        }),
        tenantDb.appointment.findMany({
          where: { status: "no_show", startsAt: { gte: sevenDaysAgo, lt: tomorrow }, deletedAt: null },
        }),
        tenantDb.appointment.findMany({
          where: { status: "no_show", startsAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo }, deletedAt: null },
        }),
        tenantDb.appointment.findMany({
          where: { startsAt: { gte: sevenDaysAgo, lt: tomorrow }, deletedAt: null, status: { notIn: ["cancelled", "no_show"] } },
          select: { startsAt: true, type: true, customerId: true, estimatedDurationMinutes: true },
        }),
        tenantDb.appointment.findMany({
          where: { startsAt: { gte: tomorrow }, deletedAt: null, status: { notIn: ["cancelled", "no_show"] } },
          select: { customerId: true },
        }),
        tenantDb.appointment.count({
          where: { startsAt: { gte: sevenDaysAgo, lt: tomorrow }, deletedAt: null },
        }),
        tenantDb.teamMember.findMany({
          where: { status: "active", deletedAt: null },
          select: { id: true },
        }),
        tenantDb.workingHour.findFirst({
          where: { dayOfWeek: today.getDay() }
        })
      ]);

      return {
        todayAppointments,
        last7DaysNoShows,
        last14DaysNoShows,
        apptLast7,
        allFutureAppts,
        last7AppointmentsCount,
        teamMembers,
        todayWorkingHour
      };
    });
  }
};
