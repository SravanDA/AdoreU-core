const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  
  await page.goto('http://localhost:3000/login');
  await page.fill('input[name="email"]', 'dev@salon.com');
  await page.fill('input[name="password"]', 'password');
  await page.click('button[type="submit"]');
  
  console.log('Clicked submit as owner...');
  
  try {
    await page.waitForNavigation({ timeout: 10000 });
    console.log('Navigated to:', page.url());
  } catch (e) {
    console.log('Navigation timeout! Still on:', page.url());
  }
  
  // Wait a bit to let any infinite loops crash or resolve
  await page.waitForTimeout(5000);
  console.log('Current URL after 5s:', page.url());
  
  await browser.close();
})();
