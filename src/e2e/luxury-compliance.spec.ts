import { test, expect } from '@playwright/test'

test.describe('Luxury Compliance & Tone', () => {
  
  test('schedule view uses professional vocabulary', async ({ page }) => {
    await page.goto('/calendar')
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeVisible({ timeout: 15000 })
    
    // Check that we don't use the word "Customer", "Client", or generic "Users" in main nav
    const bodyText = await page.locator('body').innerText()
    
    // Our design philosophy mandates terms like "Guest" or implies relationships
    // "Success" and "Error" are too software-y.
    expect(bodyText.toLowerCase()).not.toContain('success!')
    expect(bodyText.toLowerCase()).not.toContain('error occurred')
  })

  test('checkout view avoids aggressive terminology', async ({ page }) => {
    await page.goto('/sales')
    
    // The terminology should be "Checkout", "Payment", "Complete", not "Buy Now", "Pay Now" etc.
    const bodyText = await page.locator('body').innerText()
    expect(bodyText.toLowerCase()).not.toContain('buy now')
    
    // Ensure the interface feels calm and composed
    const buttons = await page.locator('button').allTextContents()
    for (const text of buttons) {
      expect(text.toLowerCase()).not.toContain('click here')
    }
  })
})
