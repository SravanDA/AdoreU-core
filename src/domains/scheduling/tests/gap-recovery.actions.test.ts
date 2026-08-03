import { describe, it, expect, vi, beforeEach } from 'vitest'
import { notifyWaitlistForGapAction, sendGapFlashOfferAction } from '../actions/gap-recovery.actions'
import { waitlistService } from '../services/waitlist.service'
import { db } from '../../../lib/db'

// Mock dependencies
vi.mock('../../../lib/session', () => ({
  loadSession: vi.fn().mockResolvedValue({
    workspace: { id: 'ws_1' },
    user: { id: 'user_1' }
  })
}))

vi.mock('../services/waitlist.service', () => ({
  waitlistService: {
    findMatches: vi.fn()
  }
}))

vi.mock('../../../lib/db', () => ({
  db: {
    aIDecisionLog: {
      create: vi.fn()
    },
    appointment: {
      findMany: vi.fn()
    }
  }
}))

describe('Gap Recovery Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('notifyWaitlistForGapAction', () => {
    it('should return error if no matches found', async () => {
      vi.mocked(waitlistService.findMatches).mockResolvedValueOnce([])
      const res = await notifyWaitlistForGapAction('gap_1', 'staff_1', new Date('2026-07-30T10:00:00Z'), 60)
      expect(res.success).toBe(false)
      expect(res.message).toBe('No waitlist matches found for this gap.')
    })

    it('should log to AIDecisionLog when matches are found', async () => {
      vi.mocked(waitlistService.findMatches).mockResolvedValueOnce([
        { id: 'entry_1' }, { id: 'entry_2' }
      ] as any)
      
      const res = await notifyWaitlistForGapAction('gap_1', 'staff_1', new Date('2026-07-30T10:00:00Z'), 60)
      
      expect(res.success).toBe(true)
      expect(res.message).toBe('Notified 2 waitlist clients about this opening.')
      
      expect(db.aIDecisionLog.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          workspaceId: 'ws_1',
          actionType: 'waitlist_fill',
          decisionType: 'auto_execute',
          entityType: 'gap',
          entityId: 'gap_1'
        })
      }))
    })
  })

  describe('sendGapFlashOfferAction', () => {
    it('should return error if no overdue clients found', async () => {
      vi.mocked(db.appointment.findMany).mockResolvedValueOnce([])
      const res = await sendGapFlashOfferAction('gap_1', 'staff_1', new Date('2026-07-30T10:00:00Z'), 60)
      expect(res.success).toBe(false)
      expect(res.message).toBe('No overdue clients found for this professional.')
    })

    it('should log to AIDecisionLog and return success for overdue clients', async () => {
      vi.mocked(db.appointment.findMany).mockResolvedValueOnce([
        { customerId: 'cust_1' }, { customerId: 'cust_2' }
      ] as any)
      
      const res = await sendGapFlashOfferAction('gap_1', 'staff_1', new Date('2026-07-30T10:00:00Z'), 60)
      
      expect(res.success).toBe(true)
      expect(res.message).toBe('Flash offer sent to 2 clients overdue for rebooking with this professional.')
      
      expect(db.aIDecisionLog.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          workspaceId: 'ws_1',
          actionType: 'recovery', // Flash offer falls under recovery
          decisionType: 'auto_execute',
          entityType: 'gap',
          entityId: 'gap_1'
        })
      }))
    })
  })
})
