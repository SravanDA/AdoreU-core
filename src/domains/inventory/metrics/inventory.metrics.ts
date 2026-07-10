import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const inventoryMetrics = {
  async getDashboardInventoryRollup(workspaceId: string) {
    const cacheKey = `metrics:inventory:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);

      const [
        totalItems,
        lowStockItems,
        outOfStockItems
      ] = await Promise.all([
        tenantDb.inventoryItem.count({ where: { workspaceId } }),
        tenantDb.inventoryItem.count({ 
          where: { 
            workspaceId, 
            currentStock: { gt: 0, lte: tenantDb.inventoryItem.fields.minStock } 
          } 
        }),
        tenantDb.inventoryItem.count({ 
          where: { workspaceId, currentStock: { lte: 0 } } 
        })
      ]);

      return {
        totalItems,
        lowStockItems,
        outOfStockItems
      };
    });
  }
};
