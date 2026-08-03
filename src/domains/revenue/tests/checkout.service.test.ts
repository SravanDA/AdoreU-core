import { describe, it, expect, vi, beforeEach } from "vitest"
import { checkoutService } from "../services/checkout.service"

// Mock the DB
vi.mock("@/lib/db", () => ({
  db: {
    workspaceSettings: {
      findUnique: vi.fn().mockResolvedValue({ smartCartEnabled: true })
    }
  }
}))

// Mock taxConfigService
vi.mock("../pricing/tax-config.service", () => ({
  taxConfigService: {
    getDefaultTaxCategory: vi.fn().mockResolvedValue({
      id: "tax_1",
      isTaxInclusive: false,
      rates: [{ name: "VAT", percentage: 10 }]
    })
  }
}))

describe("Checkout Service - calculateCheckoutIntelligence", () => {
  const workspaceId = "ws_1"
  const customerId = "cust_1"
  
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("calculates basic subtotal and exclusive tax correctly", async () => {
    const cart = [
      { id: "item_1", name: "Haircut", type: "service", price: 100, quantity: 1 }
    ]
    const result = await checkoutService.calculateCheckoutIntelligence(workspaceId, customerId, cart)
    
    expect(result.subtotal).toBe(100)
    expect(result.taxAmount).toBe(10) // 10% exclusive
    expect(result.grandTotal).toBe(110)
    expect(result.totalSavings).toBe(0)
  })

  it("applies fixed manual discounts correctly", async () => {
    const cart = [
      { id: "item_1", name: "Haircut", type: "service", price: 100, quantity: 1 }
    ]
    const result = await checkoutService.calculateCheckoutIntelligence(
      workspaceId, customerId, cart, "fixed", 20
    )
    
    expect(result.subtotal).toBe(100)
    expect(result.totalSavings).toBe(20)
    // taxable amount = 80 -> tax = 8
    expect(result.taxAmount).toBe(8)
    // grand total = 80 + 8 = 88
    expect(result.grandTotal).toBe(88)
  })

  it("generates smart cart upsells based on cart content", async () => {
    const cart = [
      { id: "item_1", name: "Balayage Color", type: "service", price: 200, quantity: 1 }
    ]
    const result = await checkoutService.calculateCheckoutIntelligence(workspaceId, customerId, cart)
    
    expect(result.upsellRecommendations.length).toBeGreaterThan(0)
    expect(result.upsellRecommendations[0].name).toContain("Olaplex")
  })
})
