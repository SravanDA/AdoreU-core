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
    
    console.log('Navigating to insights?tab=staff...');
    await page.goto('http://localhost:3000/insights?tab=staff');
    await page.waitForTimeout(3000);
    
    let content = await page.evaluate(() => document.body.innerText);
    console.log('Staff Page Loaded?', content.includes('Staff Performance') ? 'YES' : 'NO');
    
    console.log('Navigating to insights?tab=services...');
    await page.goto('http://localhost:3000/insights?tab=services');
    await page.waitForTimeout(3000);
    
    content = await page.evaluate(() => document.body.innerText);
    console.log('Services Page Loaded?', content.includes('Service Performance') ? 'YES' : 'NO');

  } catch (err) {
    console.error('Script failed:', err);
  } finally {
    await browser.close();
  }
})();
