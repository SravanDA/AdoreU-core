import { CartItemContext, PricingSessionContext } from "./types"

export const taxEngine = {
  /**
   * Stage 10: Delegate to Tax Engine
   * Calculates taxes based on the taxableAmount and the dynamically resolved TaxCategory for each item.
   */
  calculateTaxes(context: PricingSessionContext): PricingSessionContext {
    context.totalTax = 0

    // First, handle item-level taxes
    for (const item of context.items) {
      if (!item.taxCategory || item.taxCategory.rates.length === 0) {
        // No tax configured for this item
        item.taxRates = []
        item.taxAmount = 0
        continue
      }

      const totalTaxRatePercentage = item.taxCategory.rates.reduce((sum, rate) => sum + rate.percentage, 0)
      const isInclusive = item.taxCategory.isTaxInclusive

      // Overwrite the item-level flag with the authoritative category flag
      item.isTaxInclusive = isInclusive

      item.taxRates = item.taxCategory.rates.map(r => ({
        name: r.name,
        rate: r.percentage,
        amount: 0
      }))

      if (item.taxableAmount <= 0) {
        item.taxAmount = 0
        continue
      }

      if (isInclusive) {
        // formula: Tax = (TaxableAmount * Rate) / (100 + Rate)
        const taxFactor = totalTaxRatePercentage / (100 + totalTaxRatePercentage)
        item.taxAmount = item.taxableAmount * taxFactor
      } else {
        // exclusive: Tax = TaxableAmount * (Rate / 100)
        item.taxAmount = item.taxableAmount * (totalTaxRatePercentage / 100)
      }

      // Distribute to specific tax jurisdictions
      for (const rate of item.taxRates) {
        if (isInclusive) {
           rate.amount = item.taxableAmount * (rate.rate / (100 + totalTaxRatePercentage))
        } else {
           rate.amount = item.taxableAmount * (rate.rate / 100)
        }
      }

      context.totalTax += item.taxAmount
    }

    return context
  }
}
