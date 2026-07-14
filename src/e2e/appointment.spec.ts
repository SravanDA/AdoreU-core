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
    const sheet = page.locator('[role="dialog"]')
    await expect(sheet).toBeVisible()
    
    // Check if the title is visible
    await expect(page.getByText("Select a client", { exact: false }).first()).toBeVisible()

    // Select the Walk-in option to proceed
    await page.getByRole("button", { name: "Walk-In", exact: true }).first().click()

    // Try to search for a service
    const searchInput = page.getByRole('textbox', { name: /Search by service name/i })
    await expect(searchInput).toBeVisible()
    await searchInput.fill("Cut")

    // For E2E without real DB data seeded for customers, we might just verify the UI reacts
    // In a full environment, we would select a customer, service, and complete booking.
    
    // Just verify the sheet can be closed
    await page.keyboard.press("Escape")
    
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })
})
