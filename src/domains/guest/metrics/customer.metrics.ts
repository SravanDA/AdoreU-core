import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const customerMetrics = {
  async getDashboardCustomerRollup(workspaceId: string) {
    const cacheKey = `metrics:customer:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 30, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const sevenDaysFromNow = new Date(today);
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

      const [
        todayFeedbacks,
        last7DaysFeedbacks,
        activeMembers,
        expiringMembershipsRecords,
        last7DaysCompletedVisits,
        allCustomers,
        recentHealthSnapshots,
      ] = await Promise.all([
        tenantDb.feedback.findMany({
          where: { createdAt: { gte: today, lt: tomorrow } },
        }),
        tenantDb.feedback.findMany({
          where: { createdAt: { gte: sevenDaysAgo, lt: tomorrow } },
        }),
        tenantDb.customerEntitlement.count({
          where: { status: "active" }
        }),
        tenantDb.customerEntitlement.findMany({
          where: {
            status: "active",
            currentPeriodEnd: { gte: today, lt: sevenDaysFromNow }
          },
          include: {
            owner: { select: { id: true, fullName: true } },
            blueprint: { select: { name: true } }
          }
        }),
        tenantDb.visit.findMany({
          where: { visitDate: { gte: sevenDaysAgo, lt: today } },
          include: {
            customer: {
              select: { id: true, fullName: true, phone: true, isVip: true, lastVisitDate: true, totalVisits: true, lifetimeValue: true, dateOfBirth: true, createdAt: true },
            },
          },
        }),
        tenantDb.customer.findMany({
          where: { status: "active", deletedAt: null, totalVisits: { gte: 2 } },
          select: { id: true, fullName: true, phone: true, isVip: true, lastVisitDate: true, totalVisits: true, lifetimeValue: true, dateOfBirth: true, createdAt: true },
          orderBy: [{ isVip: "desc" }, { lifetimeValue: "desc" }],
          take: 100,
        }),
        tenantDb.healthSnapshot.findMany({
          where: { type: "business", snapshotAt: { gte: sevenDaysAgo, lt: tomorrow } },
          orderBy: { snapshotAt: "asc" }
        })
      ]);

      return {
        todayFeedbacks,
        last7DaysFeedbacks,
        activeMembers,
        expiringMembershipsRecords,
        last7DaysCompletedVisits,
        allCustomers,
        recentHealthSnapshots
      };
    });
  }
};
