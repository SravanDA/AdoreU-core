import { test, expect } from '@playwright/test';

test.describe('Customer Flows', () => {
  test('Self-book appointment online', async ({ page }) => {
    await page.goto('/booking/puzzles-salon');
    // Select category
    // Select specific service
    // Choose time and staff
    // Enter contact details
    // Verify booking success
  });

  test('Self check-in at kiosk', async ({ page }) => {
    await page.goto('/kiosk');
    // Enter phone number
    // Select appointment
    // Tap check in
    // Verify checked in status
  });
});
