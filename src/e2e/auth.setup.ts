import { test as setup, expect } from "@playwright/test"
import path from "path"

const authFile = path.join(__dirname, "../../playwright/.auth/user.json")

setup("authenticate", async ({ page }) => {
  // With DEV_BYPASS_AUTH=true, we set the mock auth cookie
  await page.context().addCookies([
    { name: 'adoreu_dev_bypass', value: 'ted@himym.com', domain: 'localhost', path: '/' }
  ])
  await page.goto("/calendar")
  await expect(page.locator('button[aria-label="Quick Actions"]')).toBeVisible({ timeout: 20000 })
  await page.context().storageState({ path: authFile })
})
