import { test, expect } from "@playwright/test"

test.describe("Scheduling Domain End-to-End Tests", () => {
  // Use a fixed date for reliable tests if needed, or today.
  
  test.beforeEach(async ({ page }) => {
    // Already authenticated via auth.setup.ts
    await page.goto("/calendar")
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })
  })

  test("can navigate the calendar view", async ({ page }) => {
    // Verify the grid loads
    const timeColumn = page.locator('.col-span-1.border-r')
    await expect(timeColumn).toBeVisible()

    // Verify staff columns render
    const staffColumns = page.locator('.flex-1.min-w-\\[180px\\]')
    expect(await staffColumns.count()).toBeGreaterThan(0)
  })

  test("can open the new appointment booking flow", async ({ page }) => {
    // Click a random time slot in the first staff column
    const slots = page.locator('.cursor-pointer.hover\\:bg-white\\/\\[0\\.015\\]')
    await expect(slots.first()).toBeVisible()
    await slots.first().click()

    // The booking sheet should appear
    const sheet = page.locator('[role="dialog"]')
    await expect(sheet).toBeVisible()
    await expect(page.getByText("Select a client", { exact: false }).first()).toBeVisible()
    
    // Close it
    await page.keyboard.press("Escape")
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })

  test("can interact with an existing appointment", async ({ page }) => {
    // Assuming there is at least one seeded appointment
    const appts = page.locator('div.absolute.z-\\[5\\]')
    
    // If an appointment exists, click it
    if (await appts.count() > 0) {
      await appts.first().click()
      
      // Detail drawer opens
      const detailDrawer = page.locator('[role="dialog"]')
      await expect(detailDrawer).toBeVisible()
      
      // Look for the Cancel button
      const cancelButton = detailDrawer.locator('button', { hasText: 'Cancel' })
      if (await cancelButton.isVisible()) {
        await expect(cancelButton).toBeEnabled()
      }
    }
  })
})
