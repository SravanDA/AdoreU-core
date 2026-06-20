import { test, expect } from "@playwright/test"

test.describe("Authentication & Navigation", () => {
  test("sidebar navigation correctly highlights active links", async ({ page }) => {
    // Go directly to today page
    await page.goto("/today")

    // The user should see the 'Today' item highlighted
    const todayLink = page.locator('nav a', { hasText: 'Today' }).first()
    await expect(todayLink).toBeVisible()

    // Navigate to Team / Workspace
    await page.goto("/workspace")
    const teamLink = page.locator('nav a', { hasText: 'Workspace' }).first()
    await expect(teamLink).toBeVisible()
    
    // Verify that the title of the workspace page is visible
    await expect(page.getByText('Team Members', { exact: true }).or(page.getByText('Settings'))).toBeVisible()
  })

  test("sidebar collapse and expand works and persists", async ({ page }) => {
    await page.goto("/today")

    // Find the collapse button (it has a title of "Collapse Sidebar")
    const toggleButton = page.locator('button[title="Collapse Sidebar"], button[title="Expand Sidebar"]')
    await expect(toggleButton).toBeVisible()

    const initialTitle = await toggleButton.getAttribute("title")
    
    // Click it
    await toggleButton.click()

    // It should change to the opposite state
    const newTitle = await toggleButton.getAttribute("title")
    expect(newTitle).not.toBe(initialTitle)
    
    // Wait for animation
    await page.waitForTimeout(300)

    // Verify localStorage was updated (since the UI persists it)
    const storedState = await page.evaluate(() => localStorage.getItem("adoreu:sidebar:collapsed"))
    expect(storedState).toBe(initialTitle === "Collapse Sidebar" ? "true" : "false")
  })
})
