import { test as setup, expect } from "@playwright/test"
import path from "path"

const authFile = path.join(__dirname, "../../playwright/.auth/user.json")

setup("authenticate", async ({ page }) => {
  // With DEV_BYPASS_AUTH=true, we don't need to actually login via Supabase.
  // We can just go straight to the app and save the state.
  await page.context().addCookies([{ name: 'adoreu_mock_auth_id', value: 'dev-auth-001', domain: 'localhost', path: '/' }])
  await page.goto("/today", { waitUntil: "domcontentloaded" })
  await expect(page.getByText("Today").first()).toBeVisible()
  // Save storage state anyway, even if not fully authenticated
  // In a fully configured environment, we would inject the supabase auth token here.
  await page.context().storageState({ path: authFile })
})
