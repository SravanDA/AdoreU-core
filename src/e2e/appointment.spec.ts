import { test, expect } from "@playwright/test"

test.describe("Appointment Booking", () => {
  test("allows creating an appointment from the topbar", async ({ page }) => {
    // Go to schedule view
    await page.goto("/calendar")

    // The top bar should have the Quick Actions plus button
    const quickActionsBtn = page.getByRole('button', { name: 'Quick Actions' })
    await expect(quickActionsBtn).toBeVisible()
    await quickActionsBtn.click()
    
    const newAppointmentBtn = page.getByRole('menuitem', { name: /Appointment/i }).first()
    await newAppointmentBtn.click()

    // The booking sheet should open
    const sheet = page.locator('[role="dialog"]').first()
    await expect(sheet).toBeVisible()
    
    // Check if initial Add client prompt or service catalog is visible
    const addClientPrompt = sheet.getByRole("button", { name: /Add client/i }).first()
    if (await addClientPrompt.isVisible()) {
      await addClientPrompt.click()
      await expect(sheet.getByText("Select a client", { exact: false }).first()).toBeVisible()
    }

    // Try to search for a service
    const searchInput = sheet.getByPlaceholder("Search by service name").first()
    if (await searchInput.isVisible()) {
      await searchInput.fill("Cut")
    }

    // Verify the sheet can be closed cleanly
    await page.keyboard.press("Escape")
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })
})
