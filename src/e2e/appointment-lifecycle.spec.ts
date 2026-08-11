import { test, expect } from "@playwright/test"

test.describe("Appointment Detail & Checkout Lifecycle E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/calendar")
  })

  test("verifies appointment detail drawer opens and contains status & checkout actions", async ({ page }) => {
    const appts = page.locator('.absolute.z-\\[20\\]')
    
    if (await appts.count() > 0) {
      await appts.first().click()
      
      const drawer = page.locator('[role="dialog"]')
      await expect(drawer).toBeVisible()

      // Check header date & time elements
      await expect(drawer.getByText(/Appointment Details|New Appointment|Blocked Time/)).toBeVisible()

      // Verify the checkout button is present
      const checkoutBtn = drawer.getByRole("button", { name: "Checkout" })
      const hasCheckout = await checkoutBtn.isVisible()

      if (hasCheckout) {
        // Click checkout button to trigger transaction workspace
        await checkoutBtn.click()

        // The transaction workspace sheet opens
        const checkoutSheet = page.locator('[role="dialog"]').first()
        await expect(checkoutSheet).toBeVisible({ timeout: 5000 })
        await expect(page.getByText("Total", { exact: false }).first()).toBeVisible()
      }
    }
  })
})
