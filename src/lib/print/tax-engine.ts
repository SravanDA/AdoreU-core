export interface TaxBreakdown {
  cgst: number;
  sgst: number;
  igst: number;
  cess: number;
  totalTax: number;
  subtotal: number;
  total: number;
}

export class TaxEngine {
  /**
   * Calculates GST components for a given base price and tax rate.
   * If isInclusive is true, the price already includes the tax.
   * If isInclusive is false, the tax is added on top of the price.
   */
  static calculateGST(
    price: number, 
    taxRatePercentage: number, 
    isInclusive: boolean, 
    isInterstate: boolean = false
  ): TaxBreakdown {
    
    let subtotal = 0;
    let totalTax = 0;
    let total = 0;

    if (isInclusive) {
      // price = subtotal + (subtotal * taxRate / 100)
      // subtotal = price / (1 + taxRate / 100)
      subtotal = price / (1 + (taxRatePercentage / 100));
      totalTax = price - subtotal;
      total = price;
    } else {
      subtotal = price;
      totalTax = subtotal * (taxRatePercentage / 100);
      total = subtotal + totalTax;
    }

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (isInterstate) {
      igst = totalTax;
    } else {
      cgst = totalTax / 2;
      sgst = totalTax / 2;
    }

    return {
      cgst: this.round(cgst),
      sgst: this.round(sgst),
      igst: this.round(igst),
      cess: 0, // Implement specific CESS logic here if required by product type
      totalTax: this.round(totalTax),
      subtotal: this.round(subtotal),
      total: this.round(total)
    };
  }

  private static round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
