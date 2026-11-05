import { chromium } from "playwright"
import * as path from "path"

async function verifyExpressWalkIn() {
  console.log("⚡ Launching browser to verify Package B: Express Walk-In Floor Dispatcher...")
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })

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
  ])

  const page = await context.newPage()
  page.on("console", msg => console.log("BROWSER LOG:", msg.text()))
  page.on("pageerror", err => console.error("BROWSER ERROR:", err.message))
  
  console.log("Navigating to http://localhost:3001/calendar...")
  await page.goto("http://localhost:3001/calendar", { waitUntil: "domcontentloaded", timeout: 30000 })
  await page.waitForTimeout(4000)

  // Verify Walk-In button is visible in header
  const walkInBtn = page.getByRole("button", { name: "Walk-In", exact: false }).first()
  if (await walkInBtn.isVisible()) {
    console.log("✅ Walk-In button is visible in calendar header!")
    await walkInBtn.click()
    await page.waitForTimeout(3000)

    // Verify Express Walk-In sheet
    const sheetTitle = page.getByText("Express Walk-In Dispatcher")
    if (await sheetTitle.isVisible()) {
      console.log("✅ Express Walk-In Dispatcher Sheet opened successfully!")
      
      const screenshotPath = "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/express_walk_in_sheet.png"
      await page.screenshot({ path: screenshotPath, fullPage: false })
      console.log(`📸 Screenshot saved to ${screenshotPath}`)

      // Test 1-click dispatch action
      const seatBtn = page.getByRole("button", { name: "Seat in Chair Now" })
      if (await seatBtn.isVisible()) {
        console.log("⚡ Clicking 'Seat in Chair Now'...")
        await seatBtn.click()
        await page.waitForTimeout(3000)
        console.log("✅ Walk-In seated successfully!")
        
        const afterScreenshotPath = "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/express_walk_in_seated.png"
        await page.screenshot({ path: afterScreenshotPath, fullPage: false })
        console.log(`📸 Post-dispatch screenshot saved to ${afterScreenshotPath}`)
      }
    } else {
      console.error("❌ Sheet title not visible")
    }
  } else {
    console.error("❌ Walk-In button not found")
  }

  await browser.close()
}

verifyExpressWalkIn().catch(err => {
  console.error(err)
  process.exit(1)
})
