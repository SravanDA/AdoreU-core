// AdoreU — Industry Benchmarks
// Track B: Hardcoded, versioned industry benchmarks used by the Business Coach to contextualize performance

export type BusinessType = "salon" | "spa" | "clinic" | "barbershop" | "studio" | "other"

export interface BenchmarkMetrics {
  retention90Day: number // %
  avgBillINR: number // ₹
  utilizationRate: number // %
  rebookingRate: number // %
  productAttachRate: number // % of services with product sale
  noShowRate: number // %
  avgVisitsPerYear: number
}

export const INDUSTRY_BENCHMARKS: Record<BusinessType, BenchmarkMetrics> = {
  salon: {
    retention90Day: 45,
    avgBillINR: 850,
    utilizationRate: 72,
    rebookingRate: 40,
    productAttachRate: 22,
    noShowRate: 8,
    avgVisitsPerYear: 4.2,
  },
  spa: {
    retention90Day: 35,
    avgBillINR: 1500,
    utilizationRate: 65,
    rebookingRate: 25,
    productAttachRate: 15,
    noShowRate: 5,
    avgVisitsPerYear: 2.8,
  },
  clinic: {
    retention90Day: 60,
    avgBillINR: 2200,
    utilizationRate: 80,
    rebookingRate: 70,
    productAttachRate: 45,
    noShowRate: 3,
    avgVisitsPerYear: 6.5,
  },
  barbershop: {
    retention90Day: 55,
    avgBillINR: 400,
    utilizationRate: 75,
    rebookingRate: 50,
    productAttachRate: 12,
    noShowRate: 10,
    avgVisitsPerYear: 8.5,
  },
  studio: {
    retention90Day: 40,
    avgBillINR: 1100,
    utilizationRate: 60,
    rebookingRate: 35,
    productAttachRate: 18,
    noShowRate: 7,
    avgVisitsPerYear: 3.5,
  },
  other: {
    retention90Day: 45,
    avgBillINR: 850,
    utilizationRate: 70,
    rebookingRate: 40,
    productAttachRate: 20,
    noShowRate: 8,
    avgVisitsPerYear: 4.0,
  }
}
