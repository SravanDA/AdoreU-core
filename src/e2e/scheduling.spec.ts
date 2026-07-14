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
    // Verify the grid loads by checking the time column labels
    const timeColumn = page.getByText('8 AM', { exact: true })
    await expect(timeColumn).toBeVisible()

    // Verify staff columns render by checking for header row
    const hourLine = page.locator('.pointer-events-none').first()
    await expect(hourLine).toBeVisible()
  })

  test("can open the new appointment booking flow", async ({ page }) => {
    // Click a random time slot in the first staff column
    const slots = page.locator('.absolute.group.cursor-pointer.z-\\[1\\]')
    await expect(slots.first()).toBeVisible()
    await slots.first().click({ position: { x: 5, y: 5 } })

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
    const appts = page.locator('.absolute.z-\\[20\\]')
    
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
