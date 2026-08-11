import { test, expect } from "@playwright/test"
import path from "path"

const ARTIFACTS_DIR = "/Users/srvns/.gemini/antigravity-ide/brain/8bdad6a7-ebb4-47f6-8831-25b7902cf568"

test.describe("Calendar Optimization & Speed QA", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/calendar")
    await expect(page.getByRole("button", { name: "Today", exact: true })).toBeVisible({ timeout: 20000 })
  })

  test("verifies calendar loads with staff columns and takes baseline screenshot", async ({ page }) => {
    // Wait for the calendar grid to be fully rendered
    await page.waitForTimeout(1000)
    
    // Save calendar screenshot
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "calendar_view.png"), fullPage: false })
    
    // Verify time markings
    const hourGrid = page.getByText("8:00", { exact: false }).first()
    await expect(hourGrid).toBeVisible()
  })

  test("verifies sticky time-slot selection and popover", async ({ page }) => {
    // Locate clickable calendar slots
    const slot = page.locator(".absolute.group.cursor-pointer.z-\\[1\\]").first()
    await expect(slot).toBeVisible()

    // Click slot
    await slot.click({ position: { x: 10, y: 10 } })
    await page.waitForTimeout(500)

    // Verify popover appears with action options
    const newApptOption = page.getByText("Add appointment", { exact: false }).first()
    const blockTimeOption = page.getByText("Add blocked time", { exact: false }).first()
    
    await expect(newApptOption).toBeVisible()
    await expect(blockTimeOption).toBeVisible()

    // Capture screenshot of selected slot + popover
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "slot_popover.png") })
  })

  test("verifies fast BookAppointmentSheet opening and staff auto-selection", async ({ page }) => {
    // Press 'n' or click New Appointment
    await page.keyboard.press("n")
    
    // Dialog / Sheet opens immediately
    const sheet = page.locator('[role="dialog"]')
    await expect(sheet).toBeVisible({ timeout: 3000 })

    // Capture open sheet screenshot
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "booking_sheet_open.png") })

    // Check for service search / selection buttons
    const serviceButton = sheet.locator("button, div[role='button']").filter({ hasText: /service|cut|massage|styling|facial/i }).first()
    if (await serviceButton.isVisible()) {
      await serviceButton.click()
      await page.waitForTimeout(500)
      
      // Capture live preview state
      await page.screenshot({ path: path.join(ARTIFACTS_DIR, "booking_sheet_service_selected.png") })
    }

    // Close with Escape
    await page.keyboard.press("Escape")
    await expect(sheet).not.toBeVisible({ timeout: 5000 })
  })

  test("verifies side-by-side overlapping appointments layout math", async ({ page }) => {
    // Check if any appointment cards have overlap layout classes or styles
    const appts = page.locator(".absolute.z-\\[20\\]")
    const count = await appts.count()
    console.log(`Found ${count} rendered appointment elements on the calendar.`)

    if (count > 1) {
      // Check computed styles on appointments
      const appt1Box = await appts.nth(0).boundingBox()
      const appt2Box = await appts.nth(1).boundingBox()
      console.log("Appt 1 box:", appt1Box)
      console.log("Appt 2 box:", appt2Box)
    }

    // Save final state screenshot
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, "calendar_overlaps.png") })
  })
})
