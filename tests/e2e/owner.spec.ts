import { test, expect } from '@playwright/test';

test.describe('Owner Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    // Assume owner credentials
  });

  test('Review daily brief and business dashboard', async ({ page }) => {
    await page.goto('/business');
    // Verify Revenue appears
    // Verify LTV appears
    // Verify Demand chart exists
  });

  test('Update business rules', async ({ page }) => {
    await page.goto('/business/demand');
    // Toggle priority access
    // Verify toast confirmation
  });
});
