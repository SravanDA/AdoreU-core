const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log("Navigating to team page...");
    await page.goto('http://localhost:3001/team');
    
    // Wait for a moment to let the page load
    await page.waitForTimeout(2000);
    
    console.log("Checking if modal is open or if there is an Add Staff button...");
    
    // Let's try to find the "Add Team Member" button
    const addBtn = page.getByRole('button', { name: /Add Team Member|Add Staff|New Staff/i });
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(1000);
    }
    
    // Wait for the modal or the image crop component
    console.log("Waiting for file input...");
    const fileInput = await page.locator('input[type="file"]');
    await fileInput.waitFor({ state: 'attached', timeout: 5000 });
    
    // Create a dummy image
    fs.writeFileSync('dummy.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'));
    
    console.log("Uploading file...");
    await fileInput.setInputFiles('dummy.png');
    
    await page.waitForTimeout(2000);
    
    // Check if crop dialog opened
    const saveBtn = page.getByRole('button', { name: /Save/i }).first();
    if (await saveBtn.isVisible()) {
      console.log("Crop dialog opened, clicking save...");
      await saveBtn.click();
    } else {
      console.log("Crop dialog did not open.");
    }
    
    await page.waitForTimeout(3000);
    console.log("Checking if avatar URL was set...");
    
    // The image crop upload component shows an image when an avatar is present
    const img = page.locator('img[alt="?"]').first();
    if (await img.isVisible()) {
      console.log("Avatar is visible: " + await img.getAttribute('src'));
      console.log("SUCCESS");
    } else {
      console.log("Avatar is NOT visible.");
      console.log("FAILED");
    }
    
  } catch (err) {
    console.error(err);
  } finally {
    await browser.close();
  }
})();
