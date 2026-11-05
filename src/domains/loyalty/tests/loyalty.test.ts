import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { db } from '@/lib/db'
import { LoyaltyService } from '../services/loyalty.service'
import { LoyaltyProgramService } from '../services/loyalty-program.service'

const runDbTests = process.env.RUN_DB_TESTS === 'true'
const describeDb = runDbTests ? describe : describe.skip

describeDb('Loyalty Service [Integration: requires live database]', () => {
  let workspaceId: string
  let customerId: string

  beforeAll(async () => {
    const ws = await db.workspace.create({
      data: {
        name: 'Loyalty Test Workspace',
        slug: `loyalty-test-${Date.now()}`,
        type: 'salon',
        status: 'active'
      }
    })
    workspaceId = ws.id

    const customer = await db.customer.create({
      data: {
        workspaceId,
        fullName: 'Loyal Customer',
        email: `loyal-${Date.now()}@test.com`,
        phone: '123456789'
      }
    })
    customerId = customer.id

    // Setup Loyalty Program
    await db.loyaltyProgram.upsert({
      where: { workspaceId },
      create: {
        workspaceId,
        isActive: true,
        pointsPerDollar: 1,
        redemptionRatio: 10, // 10 points = $1
      },
      update: {
        isActive: true,
        pointsPerDollar: 1,
        redemptionRatio: 10,
      }
    })
  })

  afterAll(async () => {
    if (workspaceId) {
      await db.workspace.delete({ where: { id: workspaceId } })
    }
  })

  it('should preview 0 redemption for new member', async () => {
    const preview = await LoyaltyService.getRedemptionPreview(workspaceId, customerId)
    
    expect(preview.isEligible).toBe(false)
    expect(preview.pointsAvailable).toBe(0)
    expect(preview.maxDiscountValue).toBe(0)
  })

  it('should preview correct discount for member with points', async () => {
    // Manually add points
    const member = await LoyaltyService.getMember(workspaceId, customerId)
    await db.loyaltyMember.update({
      where: { id: member.id },
      data: { currentPoints: 150 } // $15 discount with 10:1 ratio
    })

    const preview = await LoyaltyService.getRedemptionPreview(workspaceId, customerId)
    
    expect(preview.isEligible).toBe(true)
    expect(preview.pointsAvailable).toBe(150)
    expect(preview.maxDiscountValue).toBe(15) // 150 / 10
  })

  it('should correctly redeem points', async () => {
    const discount = await LoyaltyService.redeemPoints(workspaceId, customerId, 50)
    
    expect(discount).toBe(5) // 50 / 10 = $5

    const member = await LoyaltyService.getMember(workspaceId, customerId)
    expect(member.currentPoints).toBe(100) // 150 - 50 = 100
  })
})
