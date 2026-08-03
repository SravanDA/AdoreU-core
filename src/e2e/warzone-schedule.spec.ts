import { test, expect } from '@playwright/test'

test.describe('Schedule Warzone Simulation', () => {
  
  test('receptionist 1: rapidly navigates and opens appointment modals without crashing', async ({ page }) => {
    await page.goto('/calendar')
    
    // Wait for the schedule grid header to render
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })
    
    // Click a random time slot
    const slots = page.locator('.cursor-pointer.hover\\:bg-adu-neon text-white border-transparent\\/\\[0\\.015\\]')
    
    for (let i = 0; i < 3; i++) {
      if (await slots.count() > 0) {
        await slots.nth(i * 10).click()
        // Wait for New Appointment sheet/dialog
        await expect(page.getByRole('button', { name: /Add appointment/i })).toBeVisible({ timeout: 5000 })
        await page.keyboard.press('Escape')
      }
    }
  })

  test('receptionist 2: checks appointment interactions', async ({ page }) => {
    await page.goto('/calendar')
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })

    // Find any appointment
    const appts = page.locator('div[role="button"]', { hasText: /AM|PM/ })
    
    if (await appts.count() > 0) {
      const appt = appts.first()
      await appt.evaluate((el) => (el as HTMLElement).click())
      // Wait for the details drawer
      await expect(page.locator('[role="dialog"]').first()).toBeVisible({ timeout: 5000 })
    }
  })

  test('receptionist 3: checks for visual overlap density bounds', async ({ page }) => {
    await page.goto('/calendar')
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })
    
    // Look for appointment wrappers (absolute z-[5])
    const appts = page.locator('div.absolute.z-\\[5\\]')
    const count = await appts.count()
    
    for (let i = 0; i < count; i++) {
      const box = await appts.nth(i).boundingBox()
      if (box) {
        // Assert width is reasonably sized to prevent micro-slicing
        expect(box.width).toBeGreaterThan(30)
      }
    }
  })
})
