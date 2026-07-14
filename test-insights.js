const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`Browser Console Error: ${msg.text()}`);
    }
  });

  page.on('pageerror', error => {
    console.log(`Browser Page Error: ${error.message}`);
  });

  try {
    console.log("Navigating to insights page...");
    const response = await page.goto('http://localhost:3000/insights');
    console.log(`Status: ${response.status()}`);
    
    // Wait a bit to see if any client-side errors happen
    await page.waitForTimeout(2000);
    
    const content = await page.content();
    if (content.includes('Application error') || content.includes('Runtime Error')) {
      console.log("Next.js Error overlay detected in HTML.");
    } else {
      console.log("Page rendered successfully without Next.js error overlay.");
    }
  } catch (err) {
    console.error("Script error:", err);
  } finally {
    await browser.close();
  }
})();
