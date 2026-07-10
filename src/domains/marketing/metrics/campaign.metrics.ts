import { getTenantDb } from '@/lib/tenant-db';
import { withMetricsCache } from '@/lib/metrics/metrics-cache';

export const campaignMetrics = {
  async getDashboardCampaignRollup(workspaceId: string) {
    const cacheKey = `metrics:campaign:dashboard:${workspaceId}`;
    
    return withMetricsCache(cacheKey, 60, async () => {
      const tenantDb = getTenantDb(workspaceId);

      const [
        totalCampaigns,
        activeCampaigns
      ] = [0, 0];

      return {
        totalCampaigns,
        activeCampaigns
      };
    });
  }
};
