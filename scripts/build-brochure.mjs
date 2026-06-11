// Render docs/brochure.html to docs/clinic-brochure.pdf using headless Chromium.
//
// Usage:
//   node scripts/build-brochure.mjs

import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { statSync } from 'node:fs';

const HTML_PATH = resolve('docs/brochure.html');
const PDF_PATH = resolve('docs/clinic-brochure.pdf');

async function run() {
  console.log(`Rendering ${HTML_PATH}`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const url = pathToFileURL(HTML_PATH).toString();
  await page.goto(url, { waitUntil: 'networkidle' });
  // Give fonts a moment to swap in
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  await page.pdf({
    path: PDF_PATH,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0mm', bottom: '0mm', left: '0mm', right: '0mm' },
  });

  await browser.close();

  const sizeMB = (statSync(PDF_PATH).size / (1024 * 1024)).toFixed(2);
  console.log(`✓ ${PDF_PATH} (${sizeMB} MB)`);
}

run().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
