const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  let hasErrors = false;

  page.on('console', msg => {
    const text = msg.text();
    // Catch hydration mismatches, React errors, or any other errors
    if (msg.type() === 'error' || text.includes('Hydration') || text.includes('Minified React error')) {
      console.error('❌ BROWSER CONSOLE ERROR:', text);
      hasErrors = true;
    }
  });
  
  page.on('pageerror', err => {
    console.error('❌ BROWSER PAGE ERROR:', err.message);
    hasErrors = true;
  });

  await page.context().addCookies([{
    name: 'adoreu_mock_auth_id',
    value: 'dev-auth-001',
    domain: 'localhost',
    path: '/',
  }]);

  const routesToTest = [
    '/today',
    '/intelligence',
    '/calendar',
    '/customers',
    '/sales',
    '/catalog',
    '/operations',
    '/growth',
    '/settings'
  ];

  for (const route of routesToTest) {
    console.log(`\nNavigating to ${route}...`);
    try {
      await page.goto(`http://localhost:3000${route}`, { waitUntil: 'networkidle' });
      
      // Wait for any delayed rendering/hydration
      await page.waitForTimeout(2000);
      
      const errorBoundaryVisible = await page.locator('text=/Something went wrong|Something didn\'t go as planned/i').isVisible().catch(() => false);
      
      if (errorBoundaryVisible) {
        console.error(`❌ ERROR BOUNDARY VISIBLE ON ${route}`);
        hasErrors = true;
      } else {
        console.log(`✅ ${route} loaded successfully`);
      }
    } catch (e) {
      console.error(`❌ FAILED TO LOAD ${route}:`, e.message);
      hasErrors = true;
    }
  }

  await browser.close();
  
  if (hasErrors) {
    console.error("\nTEST FAILED: Errors were found during navigation.");
    process.exit(1);
  } else {
    console.log("\nALL TESTS PASSED: No client errors found.");
  }
})();
