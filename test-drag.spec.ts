import { test, expect } from '@playwright/test';

test('test drag and drop', async ({ page }) => {
  // Login first
  await page.goto('http://localhost:3000/auth/login');
  await page.fill('input[type="email"]', 'owner@adoreu.com');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard');

  // Go to calendar
  await page.goto('http://localhost:3000/calendar');
  await page.waitForTimeout(2000); // Wait for load

  // Find an appointment
  const appt = page.locator('.absolute.z-\\[20\\]').first();
  await expect(appt).toBeVisible();

  const box = await appt.boundingBox();
  if (!box) throw new Error("No bounding box");

  console.log("Original position:", box.y);

  // Drag down by 120px (1 hour)
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 130, { steps: 10 });
  await page.mouse.up();

  await page.waitForTimeout(1000);

  const newBox = await appt.boundingBox();
  console.log("New position:", newBox?.y);
  
  if (newBox?.y === box.y) {
    console.log("FAILED: Did not move");
  } else {
    console.log("SUCCESS: Moved to", newBox?.y);
  }
});
