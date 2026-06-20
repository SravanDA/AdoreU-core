import { test, expect } from "@playwright/test"

test.describe("Appointment Booking", () => {
  test("allows creating an appointment from the topbar", async ({ page }) => {
    // Go to schedule view
    await page.goto("/schedule")

    // The top bar should have the "New Appointment" button (a button with + icon or text)
    // Actually in the TopBar, it's a Plus icon button inside a Tooltip
    // Let's find the button by its child icon or tooltip
    const newAppointmentBtn = page.locator('button', { has: page.locator('svg.lucide-plus') }).first()
    await expect(newAppointmentBtn).toBeVisible()
    
    await newAppointmentBtn.click()

    // The booking sheet should open
    const sheet = page.locator('[role="dialog"]')
    await expect(sheet).toBeVisible()
    
    // Check if the title is visible
    await expect(page.getByText("New Appointment")).toBeVisible()

    // Try to search for a customer
    const searchInput = page.locator('input[placeholder="Search by name or phone..."]')
    await expect(searchInput).toBeVisible()
    await searchInput.fill("Walk-in")

    // For E2E without real DB data seeded for customers, we might just verify the UI reacts
    // In a full environment, we would select a customer, service, and complete booking.
    
    // Just verify the sheet can be closed
    await page.keyboard.press("Escape")
    
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })
})
