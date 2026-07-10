import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const revenueMetrics = {
  async getDashboardRevenueRollup(workspaceId: string) {
    const cacheKey = `metrics:revenue:dashboard:${workspaceId}`;
    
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

      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dayOfWeek = today.getDay();
      const daysToLastMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const lastMonday = new Date(today);
      lastMonday.setDate(today.getDate() - daysToLastMonday - 7);
      const lastMondayEnd = new Date(lastMonday);
      lastMondayEnd.setDate(lastMonday.getDate() + 1);

      const [
        todayInvoices,
        lastMondayInvoices,
        last7DaysInvoices,
        last14DaysInvoices,
        last30Revenue,
      ] = await Promise.all([
        tenantDb.invoice.findMany({
          where: { status: "paid", finalizedAt: { gte: today, lt: tomorrow } },
        }),
        tenantDb.invoice.findMany({
          where: { status: "paid", finalizedAt: { gte: lastMonday, lt: lastMondayEnd } },
        }),
        tenantDb.invoice.findMany({
          where: { status: "paid", finalizedAt: { gte: sevenDaysAgo, lt: tomorrow } },
        }),
        tenantDb.invoice.findMany({
          where: { status: "paid", finalizedAt: { gte: fourteenDaysAgo, lt: tomorrow } },
        }),
        tenantDb.invoice.aggregate({
          where: { status: "paid", finalizedAt: { gte: thirtyDaysAgo, lt: today } },
          _sum: { amountPaid: true },
        }),
      ]);

      return {
        todayInvoices,
        lastMondayInvoices,
        last7DaysInvoices,
        last14DaysInvoices,
        last30Revenue: Number(last30Revenue._sum.amountPaid ?? 0),
      };
    });
  }
};
