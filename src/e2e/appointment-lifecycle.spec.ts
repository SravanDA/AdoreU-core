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
      await expect(drawer.getByText("Doesn't repeat")).toBeVisible()

      // Verify the checkout button is present
      const checkoutBtn = drawer.getByRole("button", { name: "Checkout" })
      await expect(checkoutBtn).toBeVisible()

      // Click checkout button to trigger simplified receipt view
      await checkoutBtn.click()

      // Verify Sale receipt view state
      await expect(drawer.getByText("Sale")).toBeVisible({ timeout: 5000 })
      await expect(drawer.getByText("Completed")).toBeVisible()
      await expect(drawer.getByRole("button", { name: "Rebook" })).toBeVisible()
    }
  })
})
