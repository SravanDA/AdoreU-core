const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log("Navigating to login...");
  await page.goto('http://localhost:3000/login');
  
  // Wait for network to be idle
  await page.waitForLoadState('networkidle');
  
  // Login flow
  console.log("Logging in as dev...");
  await page.fill('input[type="email"]', 'dev@salon.com');
  await page.fill('input[type="password"]', 'password');
  await page.click('button[type="submit"]');
  
  await page.waitForLoadState('networkidle');
  // Wait for the URL to change from /login
  await page.waitForURL('**/today');
  console.log("Logged in!");

  const screens = [
    { name: 'today_dashboard', url: 'http://localhost:3000/owner/today' },
    { name: 'schedule', url: 'http://localhost:3000/schedule' },
    { name: 'customer_list', url: 'http://localhost:3000/relationships' },
    { name: 'team_list', url: 'http://localhost:3000/team' }
  ];

  const outputDir = '/Users/srvns/.gemini/antigravity-ide/brain/e04334b5-cefb-4368-8ced-d5c0a3938d45/scratch';

  for (const screen of screens) {
    console.log(`Auditing ${screen.name}...`);
    await page.goto(screen.url);
    await page.waitForLoadState('networkidle');
    // Wait an extra second for animations
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(outputDir, `${screen.name}.png`), fullPage: true });
  }

  await browser.close();
  console.log("Screenshots captured successfully!");
})();
