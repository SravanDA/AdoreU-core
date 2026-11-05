import { chromium } from "playwright"

async function verifyDesignAudit() {
  console.log("🎨 Launching browser to verify Linear + Fresha Design Polish...")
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
  
  // 1. Growth Campaigns
  console.log("Capturing /growth...")
  await page.goto("http://localhost:3001/growth", { waitUntil: "domcontentloaded", timeout: 30000 })
  await page.waitForTimeout(3000)
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/audit_growth_linear.png", fullPage: false })

  // 2. Settings
  console.log("Capturing /settings...")
  await page.goto("http://localhost:3001/settings", { waitUntil: "domcontentloaded", timeout: 30000 })
  await page.waitForTimeout(3000)
  await page.screenshot({ path: "/Users/srvns/.gemini/antigravity-ide/brain/66f0e01f-4da5-4956-97fe-f61a6a0a5289/audit_settings_linear.png", fullPage: false })

  console.log("✅ Audit screenshots captured successfully!")
  await browser.close()
}

verifyDesignAudit().catch(err => {
  console.error(err)
  process.exit(1)
})
