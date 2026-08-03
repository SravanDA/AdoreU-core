import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const retentionMetrics = {
  async getDashboardRetentionRollup(workspaceId: string) {
    const cacheKey = `metrics:retention:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);

      const ninetyDaysAgo = new Date(today);
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

      const oneEightyDaysAgo = new Date(today);
      oneEightyDaysAgo.setDate(oneEightyDaysAgo.getDate() - 180);

      const [
        totalCustomers,
        activeCustomers90Days,
        activeCustomers180Days,
        vipCustomers,
        newCustomers90Days
      ] = await Promise.all([
        tenantDb.customer.count({ where: { workspaceId } }),
        tenantDb.customer.count({ 
          where: { workspaceId, lastVisitDate: { gte: ninetyDaysAgo } } 
        }),
        tenantDb.customer.count({ 
          where: { workspaceId, lastVisitDate: { gte: oneEightyDaysAgo } } 
        }),
        tenantDb.customer.count({ 
          where: { workspaceId, isVip: true } 
        }),
        tenantDb.customer.count({ 
          where: { workspaceId, createdAt: { gte: ninetyDaysAgo } } 
        })
      ]);

      return {
        totalCustomers,
        active90Days: activeCustomers90Days,
        active180Days: activeCustomers180Days,
        vipCount: vipCustomers,
        newCustomers90Days,
        retentionRate90Days: totalCustomers > 0 ? (activeCustomers90Days / totalCustomers) * 100 : 0,
        retentionRate180Days: totalCustomers > 0 ? (activeCustomers180Days / totalCustomers) * 100 : 0
      };
    });
  }
};
