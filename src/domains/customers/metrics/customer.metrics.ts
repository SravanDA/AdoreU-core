import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const customerMetrics = {
  async getDashboardCustomerRollup(workspaceId: string) {
    const cacheKey = `metrics:customer:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);
      
      const now = new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);

      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [
        totalCustomers,
        newCustomers30Days,
        returningCustomers30Days
      ] = await Promise.all([
        tenantDb.customer.count({ where: { workspaceId } }),
        tenantDb.customer.count({ 
          where: { 
            workspaceId, 
            createdAt: { gte: thirtyDaysAgo },
            totalVisits: { lte: 1 } 
          } 
        }),
        tenantDb.customer.count({ 
          where: { 
            workspaceId, 
            lastVisitDate: { gte: thirtyDaysAgo },
            totalVisits: { gt: 1 } 
          } 
        })
      ]);

      return {
        totalCustomers,
        newCustomers30Days,
        returningCustomers30Days
      };
    });
  }
};
