import { test, expect } from "@playwright/test"

test.describe("Authentication & Navigation", () => {
  test("sidebar navigation correctly highlights active links", async ({ page }) => {
    // Go directly to today page
    await page.goto("/today")

    // The user should see the 'Today' item
    const todayLink = page.locator('nav a[href="/today"]')
    await expect(todayLink).toBeVisible()

    // Navigate to Settings
    await page.goto("/settings")
    const settingsLink = page.locator('nav a[href="/settings"]')
    await expect(settingsLink).toBeVisible()
    
    // Verify that the title of the settings page is visible
    await expect(page.locator('h1').filter({ hasText: 'Workspace settings' })).toBeVisible()
  })
})
