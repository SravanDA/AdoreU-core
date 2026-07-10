const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log("Navigating to login...");
  await page.goto('http://localhost:3001/login');
  
  await page.waitForLoadState('networkidle');
  
  console.log("Logging in as dev...");
  await page.fill('input[type="email"]', 'dev@salon.com');
  await page.fill('input[type="password"]', 'password');
  await page.click('button[type="submit"]');
  
  await page.waitForLoadState('networkidle');
  await page.waitForURL('**/today');
  console.log("Logged in!");

  const screens = [
    { name: 'schedule', url: 'http://localhost:3001/schedule' },
    { name: 'sales', url: 'http://localhost:3001/sales' },
    { name: 'team', url: 'http://localhost:3001/team' },
    { name: 'clients', url: 'http://localhost:3001/clients' },
    { name: 'catalog', url: 'http://localhost:3001/catalog' }
  ];

  const outputDir = '/Users/srvns/.gemini/antigravity-ide/brain/44c6f20c-c5db-4611-be7b-833a2cb4b965/scratch';

  for (const screen of screens) {
    console.log(`Auditing ${screen.name}...`);
    await page.goto(screen.url);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(outputDir, `${screen.name}.png`), fullPage: true });
  }

  await browser.close();
  console.log("Screenshots captured successfully!");
})();
