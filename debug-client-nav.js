const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err.message, err.stack));

  await page.context().addCookies([{
    name: 'adoreu_mock_auth_id',
    value: 'dev-auth-001',
    domain: 'localhost',
    path: '/',
  }]);

  console.log('Navigating to /today (full load)...');
  await page.goto('http://localhost:3000/today', { waitUntil: 'networkidle' });
  
  console.log('Clicking on Customers link in sidebar...');
  // Find the sidebar link to /customers and click it
  await page.click('nav a[href="/customers"]');
  
  await page.waitForTimeout(2000);
  
  const errorVisible = await page.locator('text="Something went wrong"').isVisible();
  console.log('Error boundary visible after client nav:', errorVisible);

  await browser.close();
})();
