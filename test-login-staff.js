const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  await page.goto('http://localhost:3000/login');
  await page.fill('input[name="email"]', 'staff@salon.com');
  await page.fill('input[name="password"]', 'Salon@123');
  await page.click('button[type="submit"]');
  
  try {
    await page.waitForNavigation({ timeout: 10000 });
    console.log('Navigated to:', page.url());
    await page.waitForTimeout(2000); // Wait for animations/loaders
    await page.screenshot({ path: 'artifacts/staff-login.png' });
    console.log('Screenshot saved to artifacts/staff-login.png');
  } catch (e) {
    console.log('Navigation timeout! Still on:', page.url());
    await page.screenshot({ path: 'artifacts/staff-login-fail.png' });
  }
  
  await browser.close();
})();
