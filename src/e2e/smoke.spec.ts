import { test, expect } from '@playwright/test';

test('E2E Smoke Test: Appointment to Checkout', async ({ page }) => {
  // Capture browser logs to debug silent failures
  page.on('console', msg => {
    console.log(`BROWSER CONSOLE [${msg.type()}]:`, msg.text());
  });
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));

  // 1. Navigate to Calendar
  await page.goto('http://localhost:3000/calendar');

  // 2. Click "Add" button and then "Appointment"
  await page.getByRole('button', { name: /Add/ }).first().click();
  await page.getByText('Appointment', { exact: true }).click();

  // 3. Skip client selection (leave empty for quick sale)

  // 4. Select a specific service
  // Wait for the service search input or service buttons to appear
  await page.waitForSelector('button:has-text("Gel Nails")', { timeout: 10000 });
  const serviceName = 'Gel Nails';
  await page.locator('button').filter({ hasText: serviceName }).first().click();

  // 5. Book the appointment (Save)
  const saveButton = page.getByRole('button', { name: /Save/i }).first();
  await saveButton.click();

  // Wait for calendar to reload and show the appointment
  await page.waitForTimeout(3000);

  // Find an appointment and click it (filter out block times and completed appointments)
  const appointment = page.locator('.absolute.z-\\[20\\]:not(:has(.opacity-70))').filter({ hasText: /Quick Sale/i }).first();
  await appointment.waitFor({ state: 'visible', timeout: 15000 });
  
  // Use standard Playwright click so it bubbles properly to child elements with onClick
  await appointment.click({ force: true });

  // Log drawer text
  const drawer = page.locator('[role="dialog"]').first();
  await drawer.waitFor({ state: 'visible', timeout: 10000 });
  console.log("Drawer content: ", await drawer.textContent());

  // Wait for the Appointment details drawer to open
  await page.waitForSelector('text=To pay', { timeout: 30000 });

  // Complete the appointment lifecycle to reach Checkout
  // The primary action button at the bottom of the drawer advances the state.
  for (let i = 0; i < 4; i++) {
    // If the Cash button is visible, the Checkout Sheet is open and we are done!
    const isCashVisible = await page.getByRole('button', { name: /Cash/i }).first().isVisible();
    if (isCashVisible) break;

    const primaryBtn = page.locator('button.rounded-full').filter({ hasText: /Check In|Start Service|Complete Service|Checkout/i }).first();
    
    try {
      await primaryBtn.waitFor({ state: 'visible', timeout: 5000 });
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

  // 8. Wait for the Checkout Sheet and advance to payment step
  const nextBtn = page.getByRole('button', { name: /Continue to tip|Continue to payment|Pay now|Settle & complete|Checkout/i }).first();
  await nextBtn.waitFor({ state: 'visible', timeout: 15000 });
  await nextBtn.click();
  
  // Advance through the tip step if needed
  const toPaymentBtn = page.getByRole('button', { name: /Continue to payment/i }).first();
  if (await toPaymentBtn.isVisible()) {
    await toPaymentBtn.click();
  }

  // 9. Wait for the Payment Methods and Choose Cash
  const cashButton = page.getByRole('button', { name: /Cash/i }).first();
  await cashButton.waitFor({ state: 'visible', timeout: 5000 });
  await cashButton.click();
  
  // 10. Complete Checkout / Charge
  // First, confirm the amount in the payment keypad modal
  const keypadPayButton = page.getByRole('button', { name: /Settle Payment|Add Tender/i }).first();
  await keypadPayButton.click();

  // Note: Settle Payment automatically executes the transaction if balance is covered.
  // We don't need to click the bottom Pay now button.

  // 11. Wait for Success screen (overlay fades in, so wait for it to be attached)
  const overlay = page.locator('[data-testid="transaction-success-overlay"]');
  await expect(overlay).toBeAttached({ timeout: 15000 });
  console.log("SMOKE TEST SUCCESSFUL: Booking -> Checkout -> Payment");
});
