import { formatCurrencyServer } from "@/lib/currency.server"
import { db } from "@/lib/db"

export const intelligenceService = {
  /**
   * Compiles the Customer 360 JSON context for the AI prompt.
   * Leverages Phase 4 Ledger data, Phase 5 Health data, and Memory lineage.
   */
  async buildCustomer360Context(workspaceId: string, customerId: string) {
    const customer = await db.customer.findUnique({
      where: { id: customerId },
      include: {
        lifecycle: true,
        memories: {
          where: { isActive: true },
          orderBy: { importance: "desc" },
          take: 5
        },
        ownedEntitlements: {
          where: { status: 'active' },
          include: { 
            blueprint: true,
          }
        }
      }
    })

    if (!customer) throw new Error("Customer not found")

    // Financial context (Phase 4 integration)
    // We would calculate LTV from ledger, but we'll use the cached customer.lifetimeValue for speed
    const financialContext = {
      ltv: customer.lifetimeValue,
      unspentPackageValue: 0
    }

    const healthContext = {
      score: customer.lifecycle?.relationshipHealth || 0,
      trend: "stable"
    }

    const memoryContext = customer.memories.map((m: any) => m.content)

    return {
      profile: {
        id: customer.id,
        name: customer.fullName,
        vip: customer.isVip,
        phone: customer.phone
      },
      financialContext,
      healthContext,
      memoryContext
    }
  },

  async generateAISummary(workspaceId: string, customerId: string) {
    const lifecycle = await db.customerLifecycle.findUnique({ where: { customerId } })
    if (lifecycle?.cacheUpdatedAt) {
      const hoursSinceCache = (new Date().getTime() - lifecycle.cacheUpdatedAt.getTime()) / (1000 * 60 * 60)
      if (hoursSinceCache < 24 && lifecycle.profile360Cache) {
        return lifecycle.profile360Cache
      }
    }

    const context = await this.buildCustomer360Context(workspaceId, customerId)

    // SIMULATED LLM CALL: Instead of openai.chat.completions, we structure the output deterministically based on context.
    let summaryText = `Client ${context.profile.name} is a ${context.profile.vip ? 'VIP ' : ''}customer with a ${context.healthContext.trend} health score of ${context.healthContext.score}. `
    if (context.financialContext.unspentPackageValue > 0) {
      summaryText += `They have $${await formatCurrencyServer(context.financialContext.unspentPackageValue)} in active package liabilities. `
    }
    if (context.memoryContext.length > 0) {
      summaryText += `Important notes: ${context.memoryContext.join("; ")}.`
    }

    const aiSummary = {
      generatedAt: new Date(),
      summary: summaryText,
      talkingPoints: [
        `Thank them for their loyalty (LTV: $${await formatCurrencyServer(context.financialContext.ltv)})`,
        context.healthContext.score < 50 ? "Check in on their recent experience (Health is low)." : "Recommend a new product.",
      ]
    }

    // Save to Cache
    await db.customerLifecycle.update({
      where: { customerId },
      data: {
        profile360Cache: aiSummary as any,
        cacheUpdatedAt: new Date()
      }
    })

    return aiSummary
  }
}
