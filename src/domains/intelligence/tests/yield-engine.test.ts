import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getYieldPricing } from '../services/yield-engine.service'
import { isFeatureEnabled } from '@/lib/feature-flags'

vi.mock('@/lib/feature-flags', () => ({
  isFeatureEnabled: vi.fn()
}))

describe('Yield Engine Service', () => {
  const WORKSPACE_ID = 'ws_123'
  const BASE_PRICE = 100

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(isFeatureEnabled).mockResolvedValue(true)
  })

  it('returns STANDARD pricing if feature flag is disabled', async () => {
    vi.mocked(isFeatureEnabled).mockResolvedValue(false)
    const saturdayPeak = new Date('2026-08-01T12:00:00Z') // Saturday noon

    const result = await getYieldPricing(WORKSPACE_ID, BASE_PRICE, saturdayPeak)
    
    expect(result).toMatchObject({
      originalPrice: BASE_PRICE,
      finalPrice: BASE_PRICE,
      tier: 'STANDARD',
      isActive: false
    })
  })

  it('returns PEAK pricing for Saturday afternoons', async () => {
    // 2026-08-01 is a Saturday
    const saturdayPeak = new Date('2026-08-01T14:00:00Z')

    const result = await getYieldPricing(WORKSPACE_ID, BASE_PRICE, saturdayPeak)
    
    expect(result).toMatchObject({
      originalPrice: BASE_PRICE,
      finalPrice: 115, // 100 * 1.15
      tier: 'PEAK',
      isActive: true
    })
  })

  it('returns SAVER pricing for Tuesday afternoons', async () => {
    // 2026-08-04 is a Tuesday
    const tuesdaySaver = new Date('2026-08-04T14:00:00Z')

    const result = await getYieldPricing(WORKSPACE_ID, BASE_PRICE, tuesdaySaver)
    
    expect(result).toMatchObject({
      originalPrice: BASE_PRICE,
      finalPrice: 85, // 100 * 0.85
      tier: 'SAVER',
      isActive: true
    })
  })

  it('returns STANDARD pricing for Wednesday mornings', async () => {
    // 2026-08-05 is a Wednesday
    const wedMorning = new Date('2026-08-05T10:00:00Z')

    const result = await getYieldPricing(WORKSPACE_ID, BASE_PRICE, wedMorning)
    
    expect(result).toMatchObject({
      originalPrice: BASE_PRICE,
      finalPrice: 100,
      tier: 'STANDARD',
      isActive: true
    })
  })

  it('handles negative or zero base prices gracefully without crashing', async () => {
    const saturdayPeak = new Date('2026-08-01T14:00:00Z')

    const result = await getYieldPricing(WORKSPACE_ID, 0, saturdayPeak)
    
    expect(result).toMatchObject({
      originalPrice: 0,
      finalPrice: 0,
      tier: 'STANDARD',
      isActive: false
    })
  })
})
