import { test, expect } from "@playwright/test"

/**
 * AdoreU — Full Application E2E Smoke Tests
 *
 * Tests every platform page for:
 *  1. Successful navigation (no redirect to /login, no 404)
 *  2. Page renders real content (not error boundary, not blank)
 *  3. No infinite spinners
 *  4. Core interactive elements are present and functional
 */

test.describe("Full App Page Health", () => {

  // ─── Today ──────────────────────────────────────────
  test("today page loads and renders dashboard", async ({ page }) => {
    await page.goto("/today")
    await expect(page).not.toHaveURL(/\/login/)
    await expect(page.locator("text=/Today|Good morning|Good afternoon|Good evening/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Calendar / Schedule ────────────────────────────
  test("calendar page loads and renders schedule grid", async ({ page }) => {
    await page.goto("/calendar")
    await expect(page).not.toHaveURL(/\/login/)
    // The schedule header has a "Today" button
    await expect(page.getByRole("button", { name: "Today", exact: true })).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Customers / Clients ───────────────────────────
  test("customers page loads and renders client list", async ({ page }) => {
    await page.goto("/customers")
    await expect(page).not.toHaveURL(/\/login/)
    // Should show Clients heading or an Add button
    await expect(page.locator("text=/Clients|Client/i").first()).toBeVisible({ timeout: 20000 })
    await expect(page.getByRole("button", { name: "Add" })).toBeVisible()
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
    // Should not be stuck on infinite loading
    await expect(page.locator(".adu-shimmer")).toHaveCount(0, { timeout: 15000 })
  })

  // ─── Sales ─────────────────────────────────────────
  test("sales page loads and renders transaction view", async ({ page }) => {
    await page.goto("/sales")
    await expect(page).not.toHaveURL(/\/login/)
    // Sales page should show transaction list or empty state
    await expect(page.locator("text=/Recent|Transaction|Invoice|Sales|New Sale/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Catalog ───────────────────────────────────────
  test("catalog page loads and renders service list", async ({ page }) => {
    await page.goto("/catalog")
    await expect(page).not.toHaveURL(/\/login/)
    // Should show service list or empty state
    await expect(page.locator("text=/Service|Catalog|Category|Add/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Operations / Team ─────────────────────────────
  test("operations page loads and renders team view", async ({ page }) => {
    await page.goto("/operations")
    await expect(page).not.toHaveURL(/\/login/)
    // Should show team roster or empty state
    await expect(page.locator("text=/Team|Staff|Member|Roster|Operations/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Growth ────────────────────────────────────────
  test("growth page loads and renders", async ({ page }) => {
    await page.goto("/growth")
    await expect(page).not.toHaveURL(/\/login/)
    // Should show growth hub content or empty state
    await expect(page.locator("text=/Growth|Campaign|Marketing|Outreach|Audience/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Insights / Reports ────────────────────────────
  test("insights page loads and renders command center", async ({ page }) => {
    await page.goto("/insights")
    await expect(page).not.toHaveURL(/\/login/)
    // Should show insights/reports content
    await expect(page.locator("text=/Insight|Report|Revenue|Sales|Overview|Command/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Settings ──────────────────────────────────────
  test("settings page loads and renders", async ({ page }) => {
    await page.goto("/settings")
    await expect(page).not.toHaveURL(/\/login/)
    await expect(page.locator("text=/Settings|Workspace|Business/i").first()).toBeVisible({ timeout: 20000 })
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })
})

test.describe("Core Functionality Tests", () => {

  // ─── Customer Creation Flow ─────────────────────────
  test("can create a customer from the clients page", async ({ page }) => {
    await page.goto("/customers")
    await expect(page.getByRole("button", { name: "Add" })).toBeVisible({ timeout: 15000 })
    await page.getByRole("button", { name: "Add" }).click()

    const testName = `E2E Test ${Date.now().toString().slice(-6)}`
    const testPhone = `98${Math.floor(Math.random() * 100000000).toString().padStart(8, "0")}`
    
    await page.fill('input[id="firstName"]', testName)
    await page.fill('input[id="phone"]', testPhone)

    const submitButton = page.getByRole("button", { name: /Save Changes|Add Customer/i })
    await submitButton.click()

    // Wait for dialog to close or success toast
    await Promise.race([
      expect(page.locator('[role="dialog"]')).not.toBeVisible({ timeout: 15000 }),
      page.waitForSelector("[data-sonner-toast]", { timeout: 15000 }),
    ]).catch(() => {})

    // Verify no error toasts
    const toasts = await page.locator("[data-sonner-toast]").allTextContents()
    const errorToasts = toasts.filter(t => t.toLowerCase().includes("error") || t.toLowerCase().includes("failed"))
    expect(errorToasts).toHaveLength(0)
  })

  // ─── Calendar Navigation ──────────────────────────
  test("can navigate forward/back in calendar", async ({ page }) => {
    await page.goto("/calendar")
    await expect(page.getByRole("button", { name: "Today", exact: true })).toBeVisible({ timeout: 15000 })

    // Click next day
    const nextBtn = page.locator('button').filter({ has: page.locator('.lucide-chevron-right') }).first()
    await expect(nextBtn).toBeVisible()
    await nextBtn.click()
    await page.waitForTimeout(500)

    // Click today to go back
    await page.getByRole("button", { name: "Today", exact: true }).click()
    await page.waitForTimeout(500)

    // Verify still no error
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Quick Actions from TopBar ────────────────────
  test("topbar quick actions open booking sheet", async ({ page }) => {
    await page.goto("/calendar")
    await expect(page.getByRole("button", { name: "Today", exact: true })).toBeVisible({ timeout: 15000 })

    // Click the + button in the top bar
    const quickActionsBtn = page.locator('button[aria-label="Quick Actions"]')
    await expect(quickActionsBtn).toBeVisible()
    await quickActionsBtn.click()

    // Dropdown should appear with appointment option
    const appointmentItem = page.locator('[data-slot="dropdown-menu-item"]').filter({ hasText: /Appointment/i }).first()
    await expect(appointmentItem).toBeVisible({ timeout: 5000 })
    await appointmentItem.click()

    // Booking sheet should open
    const dialog = page.locator('[role="dialog"]').first()
    await expect(dialog).toBeVisible({ timeout: 10000 })
  })

  // ─── Catalog Service Listing ──────────────────────
  test("catalog shows services or empty state", async ({ page }) => {
    await page.goto("/catalog")
    // Wait for content to render
    await page.waitForTimeout(2000)
    
    // Either shows a service list with items, or an empty state
    const hasContent = await page.locator("text=/Service|Category|Add|No services/i").first().isVisible()
    expect(hasContent).toBe(true)
    
    // Verify no error boundary
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Sales Transaction Listing ────────────────────
  test("sales page shows transactions or empty state", async ({ page }) => {
    await page.goto("/sales")
    await page.waitForTimeout(2000)
    
    const hasContent = await page.locator("text=/Transaction|Invoice|Sale|No transactions|recent/i").first().isVisible()
    expect(hasContent).toBe(true)
    
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })

  // ─── Operations Team Listing ──────────────────────
  test("operations page shows team members or empty state", async ({ page }) => {
    await page.goto("/operations")
    await page.waitForTimeout(2000)
    
    const hasContent = await page.locator("text=/Team|Staff|Member|Roster|No team/i").first().isVisible()
    expect(hasContent).toBe(true)
    
    await expect(page.locator("text=/Something went wrong|Something didn't go as planned/i")).not.toBeVisible()
  })
})
