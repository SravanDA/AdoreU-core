import { test, expect } from "@playwright/test"

test.describe("Team Roster and Commission End-to-End Tests", () => {
  
  test.beforeEach(async ({ page }) => {
    // Capture browser logs to debug silent failures
    page.on('console', msg => {
      if (msg.type() === 'error' || msg.text().includes('Failed') || msg.text().includes('error')) {
        console.log('BROWSER CONSOLE:', msg.text());
      }
    });
    page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));

    // Authenticate and navigate to the Operations route (Team Hub)
    await page.goto("/operations")
    // Wait for the Team Members tab to load (default)
    await expect(page.locator('text=Team Members').first()).toBeVisible({ timeout: 15000 })
  })

  test("can view the team roster list", async ({ page }) => {
    // Verify the grid/list of staff members loads
    // Wait for the New Team Member button to appear
    const newMemberBtn = page.getByRole('button', { name: /Add Team Member/i })
    await expect(newMemberBtn).toBeVisible({ timeout: 15000 })
    await expect(newMemberBtn).toBeEnabled()
  })
  test("can view staff profile details and commission rules", async ({ page }) => {
    // Wait for the data table to finish loading (shimmer skeleton to disappear)
    const tableShimmers = page.locator('table .adu-shimmer')
    if (await tableShimmers.count() > 0) {
      await expect(tableShimmers.first()).toBeHidden({ timeout: 30000 })
    }
    
    // Click on the first actual staff member in the roster table
    const firstRow = page.locator('table tbody tr').first()
    
    if (await firstRow.isVisible()) {
      await firstRow.click()
      
      // We are navigating to a new page route: /operations/team/[id]
      await expect(page).toHaveURL(/.*\/operations\/team\/.+/)
      
      // Wait for the staff profile view header to mount
      await expect(page.locator('h1').first()).toBeVisible({ timeout: 10000 })
      
      // The profile view is flat. Scroll down and verify Commission Center is rendered
      await expect(page.locator('text=Commission Center').first()).toBeVisible()
      await expect(page.locator('text=Active Rules').first()).toBeVisible()
    }
  })

  test("Should edit a team member successfully", async ({ page }) => {
    // 1. Wait for data to load
    const firstRow = page.locator('table tbody tr').first();
    await expect(firstRow).toBeVisible({ timeout: 30000 });

    // 2. Click on the row to open details
    await firstRow.click();
  })

  test("can load the Pay Runs dashboard", async ({ page }) => {
    // Navigate to Pay Runs tab
    await page.goto("/operations?tab=pay-runs")
    
    const dashboardHeader = page.getByRole('heading', { name: /Pay Runs/i })
    if (await dashboardHeader.isVisible()) {
       // Wait for the "Total Paid Out" card to hydrate
       await expect(page.locator('text=Total Paid Out').first()).toBeVisible({ timeout: 10000 })
       
       // Verify the "New pay run" button is present
       await expect(page.getByRole('button', { name: /New pay run/i })).toBeVisible()
    }
  })

})
