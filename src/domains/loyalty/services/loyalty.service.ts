import { db } from "@/lib/db"
import { LoyaltyProgramService } from "./loyalty-program.service"

export class LoyaltyService {
  /**
   * Evaluate and update a member's tier based on lifetime points.
   */
  static async evaluateTier(workspaceId: string, memberId: string, lifetimePoints: number) {
    const tiers = await db.loyaltyTier.findMany({
      where: { workspaceId },
      orderBy: { minPoints: 'desc' } // Highest tier first
    })

    const eligibleTier = tiers.find(t => lifetimePoints >= t.minPoints)
    
    if (eligibleTier) {
      await db.loyaltyMember.update({
        where: { id: memberId },
        data: { currentTierId: eligibleTier.id }
      })
      return eligibleTier
    }
    return null
  }

  /**
   * Get or create a loyalty member profile for a customer
   */
  static async getMember(workspaceId: string, customerId: string) {
    let member = await db.loyaltyMember.findUnique({
      where: { customerId },
      include: { currentTier: true }
    })

    if (!member) {
      member = await db.loyaltyMember.create({
        data: {
          workspaceId,
          customerId,
          currentPoints: 0,
          lifetimePoints: 0,
        },
        include: { currentTier: true }
      })
      
      await this.evaluateTier(workspaceId, member.id, 0)
    }

    return member
  }

  /**
   * Earn points for a transaction (e.g. checkout)
   */
  static async earnPoints(workspaceId: string, customerId: string, amount: number, invoiceId?: string) {
    const { program } = await LoyaltyProgramService.getProgram(workspaceId)
    
    if (!program.isActive) return null

    const member = await this.getMember(workspaceId, customerId)
    
    // Base points = Amount spent * points_per_dollar
    let pointsToEarn = amount * program.pointsPerDollar

    // Apply Tier Multiplier
    if (member.currentTier) {
      pointsToEarn = pointsToEarn * Number(member.currentTier.earnMultiplier)
    }

    // Apply Slow Day Multiplier if today is a slow day
    const today = new Date().getDay()
    if (program.slowDays.includes(today)) {
      pointsToEarn = pointsToEarn * Number(program.slowDayMultiplier)
    }

    const finalPoints = Math.floor(pointsToEarn)
    if (finalPoints <= 0) return member

    // Update balance
    const updatedMember = await db.loyaltyMember.update({
      where: { id: member.id },
      data: {
        currentPoints: { increment: finalPoints },
        lifetimePoints: { increment: finalPoints },
        transactions: {
          create: {
            workspaceId,
            type: 'earn',
            points: finalPoints,
            invoiceId,
            description: `Earned points for purchase`
          }
        }
      }
    })

    // Evaluate tier auto-promotion
    await this.evaluateTier(workspaceId, member.id, updatedMember.lifetimePoints)

    return updatedMember
  }

  /**
   * Redeem points at checkout
   */
  static async redeemPoints(workspaceId: string, customerId: string, pointsToRedeem: number, invoiceId?: string) {
    const { program } = await LoyaltyProgramService.getProgram(workspaceId)
    
    if (!program.isActive) throw new Error("Loyalty program is disabled")

    const member = await this.getMember(workspaceId, customerId)
    
    if (member.currentPoints < pointsToRedeem) {
      throw new Error("Insufficient points balance")
    }

    const discountValue = pointsToRedeem / program.redemptionRatio

    await db.loyaltyMember.update({
      where: { id: member.id },
      data: {
        currentPoints: { decrement: pointsToRedeem },
        transactions: {
          create: {
            workspaceId,
            type: 'redeem',
            points: -pointsToRedeem,
            invoiceId,
            description: `Redeemed for $${discountValue.toFixed(2)} off`
          }
        }
      }
    })

    return discountValue
  }

  /**
   * Award referral bonus
   */
  static async awardReferralBonus(workspaceId: string, referrerCustomerId: string) {
    const { program } = await LoyaltyProgramService.getProgram(workspaceId)
    
    if (!program.isActive || program.referralBonusPoints <= 0) return null

    const member = await this.getMember(workspaceId, referrerCustomerId)
    
    const finalPoints = program.referralBonusPoints

    const updatedMember = await db.loyaltyMember.update({
      where: { id: member.id },
      data: {
        currentPoints: { increment: finalPoints },
        lifetimePoints: { increment: finalPoints },
        transactions: {
          create: {
            workspaceId,
            type: 'referral_bonus',
            points: finalPoints,
            description: `Referral bonus`
          }
        }
      }
    })

    await this.evaluateTier(workspaceId, member.id, updatedMember.lifetimePoints)

    return updatedMember
  }

  /**
   * Preview redemption discount
   */
  static async getRedemptionPreview(workspaceId: string, customerId: string) {
    const { program } = await LoyaltyProgramService.getProgram(workspaceId)
    
    if (!program.isActive) {
      return { isEligible: false, pointsAvailable: 0, maxDiscountValue: 0 }
    }

    const member = await this.getMember(workspaceId, customerId)
    
    if (member.currentPoints <= 0) {
      return { isEligible: false, pointsAvailable: 0, maxDiscountValue: 0 }
    }

    const maxDiscountValue = member.currentPoints / program.redemptionRatio

    return {
      isEligible: true,
      pointsAvailable: member.currentPoints,
      maxDiscountValue
    }
  }
}
