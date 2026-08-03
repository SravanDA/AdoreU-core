import { logger } from "@/lib/logger"
// AdoreU — Experiment Engine
// Track B: Manages A/B testing infrastructure for continuous optimization

import { db } from "@/lib/db"
import { statisticalAnalyzer } from "@/lib/statistical-analyzer"

export const experimentEngineService = {
  
  /**
   * Tracks an exposure when a customer is assigned to a variant.
   */
  async logExposure(experimentId: string, variantId: string, customerId: string) {
    // Upsert to ensure we only log one exposure per customer per experiment
    await db.experimentExposure.upsert({
      where: {
        experimentId_customerId: { experimentId, customerId }
      },
      update: {}, // Do nothing if already exposed
      create: {
        experimentId,
        variantId,
        customerId
      }
    })
  },

  /**
   * Logs a conversion if the customer was exposed to the experiment.
   */
  async logConversion(workspaceId: string, customerId: string, successMetric: string) {
    // Find active experiments for this metric in this workspace
    const activeExperiments = await db.experiment.findMany({
      where: {
        workspaceId,
        status: "running",
        successMetric
      }
    })

    for (const exp of activeExperiments) {
      // Find if this customer was exposed
      const exposure = await db.experimentExposure.findUnique({
        where: { experimentId_customerId: { experimentId: exp.id, customerId } }
      })

      if (exposure && !exposure.converted) {
        await db.experimentExposure.update({
          where: { id: exposure.id },
          data: {
            converted: true,
            convertedAt: new Date()
          }
        })
      }
    }
  },

  /**
   * Evaluates all running experiments. If significant, concludes them and 
   * writes the winning variant pattern to Business Memory.
   */
  async evaluateRunningExperiments() {
    const runningExperiments = await db.experiment.findMany({
      where: { status: "running" },
      include: { variants: true }
    })

    let concludedCount = 0

    for (const exp of runningExperiments) {
      if (exp.variants.length !== 2) continue // Only supporting A/B for now

      const variantA = exp.variants.find(v => v.isControl) || exp.variants[0]
      const variantB = exp.variants.find(v => v.id !== variantA.id)!

      const exposuresA = await db.experimentExposure.count({ where: { variantId: variantA.id } })
      const conversionsA = await db.experimentExposure.count({ where: { variantId: variantA.id, converted: true } })
      
      const exposuresB = await db.experimentExposure.count({ where: { variantId: variantB.id } })
      const conversionsB = await db.experimentExposure.count({ where: { variantId: variantB.id, converted: true } })

      // Ensure minimum sample size is met across both groups
      if (exposuresA + exposuresB < exp.minimumSampleSize) continue

      const stats = statisticalAnalyzer.evaluateABTest(
        exposuresA, conversionsA,
        exposuresB, conversionsB,
        0.95 // 95% confidence
      )

      if (stats.isSignificant) {
        const winnerVariantId = stats.winner === "A" ? variantA.id : variantB.id
        const winnerVariant = stats.winner === "A" ? variantA : variantB
        
        await db.experiment.update({
          where: { id: exp.id },
          data: {
            status: "concluded",
            endDate: new Date(),
            result: stats as any,
            winnerVariantId
          }
        })

        // Memory-writer pipeline: Winners become policy
        await db.businessMemory.create({
          data: {
            workspaceId: exp.workspaceId,
            category: exp.type, // e.g. "pricing", "campaign"
            pattern: `Experiment Winner: ${exp.name} - Variant ${winnerVariant.label}`,
            patternKey: `experiment_${exp.id}_winner`,
            patternPayload: {
              experimentId: exp.id,
              winningPayload: winnerVariant.payload,
              lift: stats.lift
            },
            memoryType: "observation",
            confidence: 95.0, // High confidence because it's statistically significant
            dataPoints: exposuresA + exposuresB
          }
        })

        concludedCount++
        logger.info(`[Experiment Engine] Concluded experiment ${exp.id}. Winner: ${winnerVariant.label}`)
      }
    }

    return concludedCount
  }
}
