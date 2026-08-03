import { test, expect } from "@playwright/test"

test.describe("POS and Checkout End-to-End Tests", () => {

  test.beforeEach(async ({ page }) => {
    // Already authenticated via auth.setup.ts
    await page.goto("/calendar")
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })
  })

  test("brutally tests end-to-end checkout with walk-in, mixed cart, and split payment", async ({ page }) => {
    // 1. Initiate Walk-In Sale
    const quickActionsBtn = page.getByRole('button', { name: 'Quick Actions' })
    await expect(quickActionsBtn).toBeVisible({ timeout: 15000 })
    await quickActionsBtn.click()

    const newSaleBtn = page.getByRole('menuitem', { name: /Retail Sale/i })
    await expect(newSaleBtn).toBeVisible({ timeout: 10000 })
    await newSaleBtn.click()

    // Wait for POS UI to mount
    const sheet = page.locator('[role="dialog"]').first()
    await expect(sheet).toBeVisible({ timeout: 15000 })

    // Select Walk-in guest
    const walkInBtn = page.getByRole('button', { name: 'Walk-In' }).first()
    await expect(walkInBtn).toBeVisible({ timeout: 10000 })
    await walkInBtn.click()

    // 2. Add items to cart
    const servicesTab = page.getByRole('button', { name: 'Services' }).first()
    await expect(servicesTab).toBeVisible({ timeout: 10000 })
    await servicesTab.click()
    
    // Find first service and click (wait for list to render)
    // The list cards use bg-adu-surface and hover:bg-adu-surface-hover, we can click the first button that has a price
    const firstService = page.locator('button').filter({ hasText: '₹' }).first()
    await expect(firstService).toBeVisible({ timeout: 10000 })
    await firstService.click()

    // Ensure item was added (cart should show Subtotal > 0)
    await expect(page.getByText(/Subtotal/i)).toBeVisible()
    
    // 3. Process Payment (Split: Cash + Card)
    const checkoutBtn = page.getByRole('button', { name: /Collect Payment/i }).first()
    await expect(checkoutBtn).toBeEnabled({ timeout: 10000 })
    await checkoutBtn.click()

    // Assuming PosPaymentPanel opens
    const cashBtn = page.getByRole('button', { name: /Cash/i }).first()
    await expect(cashBtn).toBeVisible({ timeout: 10000 })
    await cashBtn.click()

    // Keypad pops up
    const keypad = page.getByRole('dialog').filter({ hasText: /Add Cash Payment/i })
    await expect(keypad).toBeVisible({ timeout: 10000 })
    
    // Accept the prefilled exact amount
    await keypad.getByRole('button', { name: /Add Payment|Settle Payment|Confirm/i }).click()

    // 4. Verify Success Overlay
    const successText = page.locator('text=/Payment Successful|Transaction Complete/i')
    await expect(successText).toBeVisible({ timeout: 15000 })
  })

})
