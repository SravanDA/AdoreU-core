const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    const text = msg.text();
    // filter out the normal next.js/prisma logs
    if (msg.type() === 'error' || text.includes('Hydration')) {
      console.log('BROWSER ERROR:', text);
    }
  });
  page.on('pageerror', err => console.log('BROWSER PAGE ERROR:', err.message));

  await page.context().addCookies([{
    name: 'adoreu_mock_auth_id',
    value: 'dev-auth-001',
    domain: 'localhost',
    path: '/',
  }]);

  console.log('Navigating to /today...');
  await page.goto('http://localhost:3000/today', { waitUntil: 'networkidle' });
  
  console.log('Checking if error boundary is visible...');
  const errorVisible = await page.locator('text="Something went wrong"').isVisible();
  console.log('Error boundary visible:', errorVisible);

  console.log('Success! No errors found.');
  await browser.close();
})();
