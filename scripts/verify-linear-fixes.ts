import { chromium } from "playwright";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  
  // Dev bypass cookie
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

  // 1. Calendar View
  console.log("Navigating to /calendar...");
  await page.goto("http://localhost:3001/calendar", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/verify_calendar_linear.png" });

  // 2. Open Command Palette (Cmd+K)
  console.log("Opening Command Palette...");
  await page.keyboard.press("Meta+k");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/verify_command_palette_linear.png" });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);

  // 3. Today View
  console.log("Navigating to /today...");
  await page.goto("http://localhost:3001/today", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/verify_today_linear.png" });

  console.log("Screenshots captured successfully!");
  await browser.close();
}

main().catch(console.error);
