import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getWeeklyAutopsyAction } from '../actions/revenue-pulse.actions'
import { db } from '../../../lib/db'
import { gapAnalysisService } from '../services/gap-analysis.service'

// Mock dependencies
vi.mock('../../../lib/session', () => ({
  loadSession: vi.fn().mockResolvedValue({
    workspace: { id: 'ws_1' },
    user: { id: 'user_1' }
  })
}))

vi.mock('../../../lib/feature-flags', () => ({
  isFeatureEnabled: vi.fn().mockResolvedValue(true)
}))

vi.mock('../services/gap-analysis.service', () => ({
  gapAnalysisService: {
    getGapAnalysis: vi.fn()
  }
}))

vi.mock('../../../lib/db', () => ({
  db: {
    aIDecisionLog: {
      aggregate: vi.fn()
    }
  }
}))

describe('Revenue Pulse Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getWeeklyAutopsyAction', () => {
    it('should aggregate recovery data from AIDecisionLog', async () => {
      // Mock gap analysis for today
      vi.mocked(gapAnalysisService.getGapAnalysis).mockResolvedValue({
        totalRevenueLost: 5000,
        utilizationPercent: 65,
        gaps: [],
        revenuePerMinute: 10,
        activeStaffCount: 2
      } as any)

      // Mock database aggregation for recovery actions (waitlist_fill & recovery)
      vi.mocked(db.aIDecisionLog.aggregate).mockResolvedValueOnce({
        _sum: {
          outcomeImpact: 1500
        }
      } as any)

      const res = await getWeeklyAutopsyAction()
      
      expect(res.success).toBe(true)
      expect(res.data).toMatchObject({
        totalGapCost: 35000, // 5000 * 7 days (now real aggregates)
        autoRecovered: 1500, // Real DB sum
        utilization: 65
      })

      // Ensure we queried getGapAnalysis 7 times + 1 for todayData
      expect(gapAnalysisService.getGapAnalysis).toHaveBeenCalledTimes(8)

      // Ensure we queried for the last 7 days
      expect(db.aIDecisionLog.aggregate).toHaveBeenCalledWith(expect.objectContaining({
        where: expect.objectContaining({
          workspaceId: 'ws_1',
          actionType: { in: ['waitlist_fill', 'recovery'] },
          outcomeSuccess: true
        })
      }))
    })
  })
})
