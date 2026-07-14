import { test, expect } from '@playwright/test';

test('E2E Smoke Test: Appointment to Checkout', async ({ page }) => {
  // Capture browser logs to debug silent failures
  page.on('console', msg => {
    if (msg.type() === 'error' || msg.text().includes('Failed') || msg.text().includes('error')) {
      console.log('BROWSER CONSOLE:', msg.text());
    }
  });
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));

  // 1. Navigate to Calendar
  await page.goto('http://localhost:3000/calendar');

  // 2. Click "Add" button and then "Appointment"
  await page.getByRole('button', { name: /Add/ }).first().click();
  await page.getByText('Appointment', { exact: true }).click();

  // 3. Select Walk-in client
  // Wait for the drawer to appear
  await page.waitForSelector('text=Select a Client', { timeout: 10000 });
  const drawer = page.locator('[role="dialog"]').last();
  await drawer.getByText('Walk-in').first().click();

  // 4. Select a specific service
  await page.waitForSelector('text=Select a service', { timeout: 10000 });
  const serviceName = 'Architectural Design Cut';
  await page.locator('button').filter({ hasText: serviceName }).first().click();

  // 5. Book the appointment (Save)
  const saveButton = page.getByRole('button', { name: /Save/i }).first();
  await saveButton.click();

  // Wait for calendar to reload and show the appointment
  await page.waitForTimeout(3000);

  // 6. Click on the appointment we just created
  // Use data-id to reliably find an appointment card rather than by text
  const appointment = page.locator('[data-id]').first();
  await appointment.waitFor({ state: 'visible', timeout: 10000 });
  await appointment.evaluate(node => (node as HTMLElement).click());

  // Wait for the Appointment details drawer to open
  await page.waitForSelector('text=To pay', { timeout: 10000 });

  // Complete the appointment lifecycle to reach Checkout
  // The primary action button at the bottom of the drawer advances the state.
  for (let i = 0; i < 4; i++) {
    // If the Cash button is visible, the Checkout Sheet is open and we are done!
    const isCashVisible = await page.getByRole('button', { name: /Cash/i }).first().isVisible();
    if (isCashVisible) break;

    const primaryBtn = page.locator('button.h-12.rounded-full').filter({ hasText: /Check In|Start Service|Complete Service|Checkout/i }).first();
    
    try {
      await primaryBtn.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      // Check again if the Checkout sheet opened before re-clicking
      if (await page.getByRole('button', { name: /Cash/i }).first().isVisible()) break;
      
      console.log('Drawer likely closed. Re-clicking appointment card...');
      await appointment.evaluate(node => (node as HTMLElement).click());
      await primaryBtn.waitFor({ state: 'visible', timeout: 5000 });
    }
    
    const text = await primaryBtn.innerText();
    console.log(`Primary button text: ${text}`);
    
    if (text.toLowerCase().includes('checkout')) {
      await primaryBtn.click();
      break;
    }
    
    await primaryBtn.click();
    await page.waitForTimeout(5000); // Wait for DB update and UI refresh
  }

  // 8. Wait for the Checkout Sheet and click Collect Payment
  const collectPaymentButton = page.getByRole('button', { name: /COLLECT PAYMENT/i }).first();
  await collectPaymentButton.waitFor({ state: 'visible', timeout: 15000 });
  await collectPaymentButton.click();

  // 9. Wait for the Payment Methods and Choose Cash
  const cashButton = page.getByRole('button', { name: /Cash/i }).first();
  await cashButton.waitFor({ state: 'visible', timeout: 5000 });
  await cashButton.click();
  
  // 10. Complete Checkout / Charge
  const chargeButton = page.getByRole('button', { name: /Charge|Complete|Pay/i }).first();
  await chargeButton.click();

  // 11. Wait for Success screen
  await page.waitForSelector('text=Transaction Complete', { timeout: 10000 });
  console.log("SMOKE TEST SUCCESSFUL: Booking -> Checkout -> Payment");
});
