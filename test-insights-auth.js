const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`BROWSER ERROR LOG: ${msg.text()}`);
    }
  });
  
  page.on('pageerror', err => {
    console.log(`BROWSER PAGE ERROR: ${err.message}`);
  });

  try {
    console.log('Logging in...');
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'dev@salon.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button[type="submit"]');
    
    await page.waitForURL('**/today', { timeout: 10000 });
    console.log('Logged in successfully! Currently at: ' + page.url());
    
    console.log('Navigating to insights...');
    await page.goto('http://localhost:3000/insights');
    
    // Wait for the UI to settle
    await page.waitForTimeout(5000);
    
    const text = await page.evaluate(() => document.body.innerText);
    console.log('PAGE TEXT CONTENT:', text.substring(0, 500));
    
  } catch (err) {
    console.error('Script failed:', err);
  } finally {
    await browser.close();
  }
})();
