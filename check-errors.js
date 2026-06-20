const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log(`PAGE ERROR: ${msg.text()}`);
    }
  });

  page.on('pageerror', exception => {
    console.log(`UNCAUGHT EXCEPTION: ${exception}`);
  });

  console.log("Navigating...");
  await page.goto('http://localhost:8008/business', { waitUntil: 'networkidle' });
  console.log("Done waiting. Checking if Next.js overlay is present...");
  
  const nextjsError = await page.evaluate(() => {
    const nextErr = document.querySelector('nextjs-portal');
    return nextErr ? nextErr.innerHTML : null;
  });

  if (nextjsError) {
    console.log("NEXT.JS OVERLAY DETECTED!");
  } else {
    console.log("No Next.js overlay detected.");
  }

  await browser.close();
})();
