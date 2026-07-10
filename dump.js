const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ storageState: 'playwright/.auth/user.json' });
  const page = await context.newPage();
  await page.goto('http://localhost:3000/schedule');
  await page.waitForTimeout(5000);
  const html = await page.content();
  console.log(html);
  await browser.close();
})();
