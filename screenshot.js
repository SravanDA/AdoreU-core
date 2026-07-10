const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ storageState: 'playwright/.auth/user.json' });
  const page = await context.newPage();
  await page.goto('http://localhost:3000/schedule');
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'artifacts/schedule.png', fullPage: true });
  await browser.close();
})();
