import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1400, height: 932 });
await page.goto('https://spfm.in', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

const outPath = path.join(__dirname, 'public', 'images', 'proj-spfm.jpg');
await page.screenshot({ path: outPath, type: 'jpeg', quality: 90 });
await browser.close();
console.log('Saved:', outPath);
