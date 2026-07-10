import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Output to the artifact scratch folder
const outDir = '/Users/srvns/.gemini/antigravity-ide/brain/e04334b5-cefb-4368-8ced-d5c0a3938d45/scratch';

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  
  const page = await context.newPage();
  
  const pages = [
    { url: 'http://localhost:3000/today', name: 'today_v2' },
    { url: 'http://localhost:3000/schedule', name: 'schedule_v2' },
    { url: 'http://localhost:3000/relationships', name: 'relationships_v2' },
    { url: 'http://localhost:3000/reports', name: 'reports_v2' },
    { url: 'http://localhost:3000/workspace', name: 'workspace_v2' }
  ];

  for (const p of pages) {
    try {
      console.log(`Navigating to ${p.name}...`);
      await page.goto(p.url, { waitUntil: 'networkidle', timeout: 10000 });
      await page.waitForTimeout(2000); 
      await page.screenshot({ path: path.join(outDir, `${p.name}.png`), fullPage: true });
      console.log(`Captured ${p.name}.png`);
    } catch (e) {
      console.error(`Failed to capture ${p.name}`, e.message);
    }
  }

  await browser.close();
})();
