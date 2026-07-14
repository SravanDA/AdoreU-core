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
    
    console.log('Navigating to insights...');
    await page.goto('http://localhost:3000/insights');
    await page.waitForTimeout(3000);
    
    console.log('Clicking AI Insights button...');
    const aiButton = await page.locator('button', { hasText: 'AI Insights' });
    if (await aiButton.count() > 0) {
      await aiButton.click();
      console.log('Clicked AI Insights button.');
      await page.waitForTimeout(5000);
    } else {
      console.log('AI Insights button not found.');
    }
    
    const content = await page.evaluate(() => document.body.innerText);
    console.log('Deep analysis visible?', content.includes('Deep analysis of your') ? 'YES' : 'NO');
    console.log('AI response text snippet (if any):', content.substring(content.indexOf('Deep analysis of your'), content.indexOf('Deep analysis of your') + 200));
    
  } catch (err) {
    console.error('Script failed:', err);
  } finally {
    await browser.close();
  }
})();
