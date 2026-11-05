import { test, expect } from "@playwright/test"

test.describe("POS and Checkout End-to-End Tests", () => {

  test.beforeEach(async ({ page }) => {
    page.on('console', msg => console.log('BROWSER_CONSOLE:', msg.text()));
    page.on('pageerror', error => console.log('BROWSER_ERROR:', error.message));
    page.on('requestfailed', request => console.log('REQUEST_FAILED:', request.url(), request.failure()?.errorText));
    // Authenticated session
    await page.goto("/calendar")
    await expect(page.locator('button[aria-label="Quick Actions"]')).toBeVisible({ timeout: 15000 })
  })

  test("runs end-to-end checkout with quick-sale, cart items, tip selection, and cash settlement", async ({ page }) => {
    // 1. Initiate Quick Sale from TopBar Quick Actions
    const quickActionsBtn = page.locator('button[aria-label="Quick Actions"]')
    await expect(quickActionsBtn).toBeVisible({ timeout: 15000 })
    await quickActionsBtn.click()

    const quickSaleMenuItem = page.getByRole('menuitem', { name: /Quick sale/i })
    await expect(quickSaleMenuItem).toBeVisible({ timeout: 10000 })
    await quickSaleMenuItem.click()

    // 2. Wait for POS Checkout Sheet to mount
    const sheet = page.locator('[role="dialog"]').first()
    await expect(sheet).toBeVisible({ timeout: 15000 })

    // Click Quick Sale on client selector
    const clientSelectorQuickSale = page.getByRole('button', { name: /Quick Sale/i })
    await expect(clientSelectorQuickSale).toBeVisible({ timeout: 10000 })
    await clientSelectorQuickSale.click()

    // 3. Add an item from the catalog or quick sale items list
    // Ensure we are viewing Services
    const servicesTab = page.getByRole('button', { name: 'Services' })
    await expect(servicesTab).toBeVisible()
    await servicesTab.click()

    // Click the first service/product button in the catalog list
    const firstItem = page.locator('[data-testid="pos-catalog-item"]').first()
    await expect(firstItem).toBeVisible({ timeout: 15000 })
    await firstItem.click()

    // Verify Add to cart header now that the cart has items
    await expect(page.getByRole('heading', { name: 'Current Cart' })).toBeVisible({ timeout: 10000 })

    // Verify cart subtotal is updated
    await expect(page.getByText('To pay')).toBeVisible()

    // 4. Progress to Payment selection (new UI skips tip selection step)
    // Verify cart has items (Checkout button becomes enabled)
    const continueToPaymentBtn = page.getByRole('button', { name: 'Checkout' })
    await expect(continueToPaymentBtn).toBeEnabled({ timeout: 15000 })
    await continueToPaymentBtn.click()

    // Verify Select Payment view
    await expect(page.getByRole('heading', { name: /Payment/i })).toBeVisible({ timeout: 10000 })

    // 5. Select Cash tender
    const cashBtn = page.getByRole('button', { name: /Cash/i }).first()
    await expect(cashBtn).toBeVisible({ timeout: 10000 })
    await cashBtn.click()

    // Keypad dialog appears
    const keypad = page.getByRole('dialog').filter({ hasText: /Add Cash Tender/i })
    await expect(keypad).toBeVisible({ timeout: 10000 })

    // Settle payment with exact prefilled amount
    const settleBtn = keypad.getByRole('button', { name: /Settle Payment/i })
    await expect(settleBtn).toBeVisible({ timeout: 10000 })
    await settleBtn.click()

    // 6. Verify Success Overlay
    const overlay = page.locator('[data-testid="transaction-success-overlay"]')
    await expect(overlay).toBeAttached({ timeout: 45000 })
    
    // Verify receipt actions exist
    const doneBtn = page.getByRole('button', { name: /Done|Skip & Close/i }).first()
    await expect(doneBtn).toBeVisible({ timeout: 15000 })
    await doneBtn.click()

    // Verify sheet closes
    await expect(page.getByRole('heading', { name: 'Current Cart' })).not.toBeVisible({ timeout: 10000 })
  })

})
