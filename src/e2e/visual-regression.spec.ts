// AdoreU — Visual Regression Tests
// Captures screenshots of the 5 most important pages.
// Run: npx playwright test visual-regression.spec.ts --update-snapshots (first time)
// Run: npx playwright test visual-regression.spec.ts (subsequent: diffs against baseline)

import { test, expect } from "@playwright/test"

const CRITICAL_PAGES = [
  { name: "dashboard", path: "/today" },
  { name: "calendar", path: "/calendar" },
  { name: "catalog-services", path: "/catalog/services" },
  { name: "customers", path: "/customers" },
  { name: "settings", path: "/settings" },
] as const

for (const page of CRITICAL_PAGES) {
  test(`visual regression: ${page.name}`, async ({ page: browserPage }) => {
    await browserPage.goto(page.path, { waitUntil: "networkidle" })

    // Wait for any animations to settle
    await browserPage.waitForTimeout(1000)

    await expect(browserPage).toHaveScreenshot(`${page.name}.png`, {
      fullPage: true,
      // Allow 0.5% pixel difference to account for anti-aliasing and font rendering
      maxDiffPixelRatio: 0.005,
    })
  })
}
