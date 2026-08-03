import "dotenv/config"
import { checkoutService } from "./src/domains/revenue/services/checkout.service"

async function run() {
  try {
    const res = await checkoutService.createInvoiceFromAppointment(
      "demo-workspace",
      undefined,
      {
        customerId: "walk-in",
        items: [
          {
            itemId: "test-item",
            itemName: "Test Service",
            itemType: "service",
            quantity: 1,
            unitPrice: 100,
            soldByStaffId: ""
          }
        ],
        discountType: "none",
        discountValue: 0
      },
      "system"
    )
    console.log("Success:", res.id)
  } catch (e: any) {
    console.error("Error:", e.message, e.stack)
  }
}

run()
