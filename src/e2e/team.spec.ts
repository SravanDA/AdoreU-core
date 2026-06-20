import { test, expect } from "@playwright/test"

test.describe("Team Management", () => {
  test("allows adding and viewing a new staff member", async ({ page }) => {
    // Navigate to workspace/team
    await page.goto("/workspace?tab=team")

    // The page should have the "Add Member" button
    const addButton = page.locator('button:has-text("+ Add Member")')
    await expect(addButton).toBeVisible()
    await addButton.click()

    // A modal should open
    const modal = page.locator('[role="dialog"]')
    await expect(modal).toBeVisible()

    // Fill out the form
    const uniqueName = `Test Professional ${Date.now()}`
    await page.fill('input[placeholder="Team member name"]', uniqueName)
    await page.fill('input[placeholder="e.g. Hair Stylist, Nail Artist"]', "QA Automation")
    
    // Select Role
    await page.click('button[role="combobox"]')
    await page.click('div[role="option"]:has-text("Professional")')

    // Click "Add Member" (Wait for state transition to Saving...)
    const submitBtn = page.locator('button:has-text("Add Member")')
    await submitBtn.click()

    // The modal should close eventually (AdoreU has no success toast in team-management.tsx natively, it just refetches)
    await expect(modal).not.toBeVisible({ timeout: 5000 })

    // The new member should be in the list
    await expect(page.getByText(uniqueName)).toBeVisible()

    // Click the new member to go to their profile
    await page.getByText(uniqueName).click()
    
    // Verify Profile page loaded
    await expect(page.getByText("Professional Capabilities")).toBeVisible()
  })
})
