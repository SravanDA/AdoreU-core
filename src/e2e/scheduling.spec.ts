import { test, expect } from "@playwright/test"

test.describe("Scheduling Domain End-to-End Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Already authenticated via auth.setup.ts
    await page.goto("/calendar")
    await expect(page.getByRole("button", { name: "Today", exact: true })).toBeVisible({ timeout: 20000 })
  })

  test("can navigate the calendar view", async ({ page }) => {
    // Verify staff columns or header row renders
    const header = page.getByRole("button", { name: "Today", exact: true })
    await expect(header).toBeVisible()

    // Verify time slot grid is rendered
    const slots = page.locator(".absolute.group.cursor-pointer.z-\\[1\\]")
    await expect(slots.first()).toBeVisible()
  })

  test("can open the new appointment booking flow via slot popover or shortcut", async ({ page }) => {
    // Click a time slot in the staff column
    const slots = page.locator(".absolute.group.cursor-pointer.z-\\[1\\]")
    await expect(slots.first()).toBeVisible()
    await slots.first().click({ position: { x: 5, y: 5 } })

    // Quick popover with "New appointment" appears
    const newApptButton = page.getByText("New appointment", { exact: false }).first()
    if (await newApptButton.isVisible()) {
      await newApptButton.click()
    } else {
      await page.keyboard.press("n")
    }

    // The booking sheet should appear
    const sheet = page.locator('[role="dialog"]')
    await expect(sheet).toBeVisible({ timeout: 5000 })
    
    // Close it
    await page.keyboard.press("Escape")
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })

  test("can interact with an existing appointment", async ({ page }) => {
    // Check if seeded appointments are rendered
    const appts = page.locator(".absolute.z-\\[20\\]")
    
    if (await appts.count() > 0) {
      await appts.first().click()
      
      // Detail drawer opens
      const detailDrawer = page.locator('[role="dialog"]')
      await expect(detailDrawer).toBeVisible({ timeout: 5000 })
      
      // Close drawer
      await page.keyboard.press("Escape")
    }
  })
})
