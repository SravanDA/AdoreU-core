import { chromium } from "playwright";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  
  await context.addCookies([
    {
      name: "adoreu_dev_bypass",
      value: "ted@himym.com",
      domain: "localhost",
      path: "/",
      httpOnly: false,
      secure: false,
      sameSite: "Lax",
    },
  ]);

  const page = await context.newPage();
  console.log("Navigating to /today...");
  await page.goto("http://localhost:3001/today", { waitUntil: "domcontentloaded", timeout: 15000 });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/verify_today_linear.png", fullPage: true });

  console.log("Today screenshot captured!");
  await browser.close();
}

main().catch(console.error);
