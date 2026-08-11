import { test, expect } from '@playwright/test';

test.describe('Customer Operations Validation', () => {
  test.beforeEach(({ page }) => {
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log(`PAGE ERROR: ${msg.text()}`);
      }
    });
  });

  test('Should load relationships page without errors', async ({ page }) => {
    await page.goto('/customers');
    await expect(page).toHaveTitle(/Guests|Relationships|AdoreU/i);
    
    // Check if there are infinite spinners
    const loaders = page.locator('.lucide-loader-2'); // typical lucide loader
    await expect(loaders).toHaveCount(0, { timeout: 10000 });
    
    // Test passes if we reach here without exceptions
  });

  test('Should create a new customer successfully', async ({ page }) => {
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()))
    await page.goto('/customers');
    
    // Find Add button.
    const addButton = page.getByRole('button', { name: 'Add' });
    await expect(addButton).toBeVisible();
    await addButton.click();

    // Fill in the form
    const uniqueSuffix = Date.now().toString().slice(-6);
    const testName = `Test User ${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
    const testPhone = `99${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`;
    await page.fill('input[id="firstName"]', testName);
    await page.fill('input[id="phone"]', testPhone);

    // Submit
    const submitButton = page.getByRole('button', { name: /Save Changes|Add Customer/i });
    await submitButton.click();

    // Wait for either the modal to close OR a toast to appear
    await Promise.race([
      expect(page.locator('[role="dialog"]')).not.toBeVisible({ timeout: 15000 }),
      page.waitForSelector('[data-sonner-toast]', { timeout: 15000 })
    ]).catch(() => {}); // ignore timeouts here

    const toasts = await page.locator('[data-sonner-toast]').allTextContents();
    const errorToasts = toasts.filter(t => !t.toLowerCase().includes("success") && !t.toLowerCase().includes("relationship"));
    if (errorToasts.length > 0) {
      console.log("ERROR TOASTS FOUND:", errorToasts);
      throw new Error(`Action failed with toast: ${errorToasts.join(", ")}`);
    }

    // Wait for modal to close if it hasn't already
    const modal = page.locator('[role="dialog"]');
    await expect(modal).not.toBeVisible({ timeout: 15000 });

    // Verify it added by searching for it
    await page.waitForTimeout(1000); // Allow React state to settle
    await page.getByPlaceholder(/Name, email/i).pressSequentially(testName, { delay: 100 });
    await expect(page.locator('table')).toContainText(testName, { timeout: 20000 });
  });

  test('can open a flat progressive disclosure customer profile and view intelligence layer', async ({ page }) => {
    await page.goto('/customers');
    
    // Wait for the shimmer to be completely gone, ensuring the real data is loaded
    const shimmers = page.locator('table .adu-shimmer');
    if (await shimmers.count() > 0) {
      await expect(shimmers.first()).toBeHidden({ timeout: 15000 });
    }

    // Now get the first real customer row
    const firstCustomerRow = page.locator('table tbody tr').first();
    await expect(firstCustomerRow).toBeVisible();

    // Click the row directly with force
    await firstCustomerRow.click({ force: true, position: { x: 300, y: 10 } });

    // Verify we navigated to the customer profile
    await expect(page).toHaveURL(/\/customers\/[a-zA-Z0-9_-]+/, { timeout: 15000 });

    // Verify the Customer Profile Header mounts
    await expect(page.locator('h1').first()).toBeVisible();

    // Verify the Intelligence / Health layer is visible
    const profileShimmers = page.locator('.adu-shimmer');
    if (await profileShimmers.count() > 0) {
      await expect(profileShimmers.first()).toBeHidden();
    }

    // Check for Lifetime Value or Total Visits text
    await expect(page.locator('text=/LTV|Lifetime Value|Total Visits|Profile/i').first()).toBeVisible();
  });
});
