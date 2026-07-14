const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Intercept console messages and errors
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err.message, err.stack));

  // Navigate with auth cookie
  await page.context().addCookies([{
    name: 'adoreu_mock_auth_id',
    value: 'dev-auth-001',
    domain: 'localhost',
    path: '/',
  }]);

  console.log('Navigating to /customers...');
  await page.goto('http://localhost:3000/customers', { waitUntil: 'networkidle' });
  
  // Wait a moment to see if error boundary triggers
  await page.waitForTimeout(2000);
  
  // Check if error boundary is visible
  const errorVisible = await page.locator('text="Something went wrong"').isVisible();
  console.log('Error boundary visible:', errorVisible);

  await browser.close();
})();
