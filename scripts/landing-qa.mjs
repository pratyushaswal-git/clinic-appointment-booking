// Quick QA pass for the marketing landing + /app route restructure.
// Usage: node scripts/landing-qa.mjs   (expects dev server on :5173)

import { chromium } from 'playwright';
import { mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const BASE = process.env.QA_URL || 'http://localhost:5173';
const OUT = 'qa-screens';

const results = [];
const record = (name, ok, notes = '') => {
  results.push({ name, ok });
  console.log(`${ok ? '✓' : '✗'} ${name}${notes ? ' — ' + notes : ''}`);
};

async function run() {
  if (existsSync(OUT)) await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', (e) => console.log('  ⚠ pageerror:', e.message));

  // 1. Landing renders at /
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  record('landing-renders', await page.locator('h1').first().isVisible());
  record('landing-no-toast', !(await page.locator('text=auto-marked as no-show').first().isVisible().catch(() => false)));
  await page.screenshot({ path: `${OUT}/L1-landing-top.png` });

  // 2. No IndexedDB seed on landing
  const dbs = await page.evaluate(async () => (await indexedDB.databases()).map((d) => d.name));
  record('landing-no-db-seed', !dbs.includes('sahyog-clinic'), `dbs=[${dbs.join(',')}]`);

  // 3. Full-page screenshot for visual review
  await page.screenshot({ path: `${OUT}/L2-landing-full.png`, fullPage: true });

  // 4. Terms / Privacy / Book-demo render
  for (const p of ['terms', 'privacy', 'book-demo']) {
    await page.goto(`${BASE}/${p}`, { waitUntil: 'networkidle' });
    const h1Visible = await page.locator('h1').first().waitFor({ timeout: 8000 }).then(() => true).catch(() => false);
    record(`${p}-renders`, h1Visible);
    await page.screenshot({ path: `${OUT}/L3-${p}.png`, fullPage: p !== 'book-demo' });
  }

  // 5. Contact form validation + dev fallback
  await page.goto(BASE + '/book-demo', { waitUntil: 'networkidle' });
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(300);
  record('form-validates-empty', await page.locator('text=Please enter your name').isVisible());
  await page.locator('input[placeholder*="Mehta"]').fill('Test Doctor');
  await page.locator('input[placeholder*="98X"]').fill('9876543210');
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1200);
  const fallbackShown = await page.locator('text=Couldn\'t send').isVisible().catch(() => false);
  const sentShown = await page.locator('text=Request received').isVisible().catch(() => false);
  record('form-dev-fallback-or-sent', fallbackShown || sentShown, fallbackShown ? 'fallback (no API in dev)' : 'sent');
  await page.screenshot({ path: `${OUT}/L4-form-submit.png` });

  // 6. Try-the-app → /app → redirected to /app/login when logged out
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE + '/app', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  record('app-redirects-to-login', page.url().includes('/app/login'), page.url());

  // 7. Login → lands on /app dashboard
  await page.locator('button[type="submit"], form button').last().click();
  await page.waitForURL((u) => !u.toString().includes('/login'), { timeout: 8000 });
  await page.waitForTimeout(1500); // seed runs now
  record('login-lands-on-app', new URL(page.url()).pathname === '/app', page.url());
  record('dashboard-renders', await page.locator('text=Today\'s schedule').first().isVisible());
  await page.screenshot({ path: `${OUT}/L5-app-dashboard.png` });

  // 8. Sidebar nav stays under /app
  await page.locator('a:has-text("Patients")').first().click();
  await page.waitForTimeout(500);
  record('patients-under-app', new URL(page.url()).pathname === '/app/patients', page.url());
  await page.locator('a:has-text("Settings")').first().click();
  await page.waitForTimeout(500);
  record('settings-under-app', new URL(page.url()).pathname === '/app/settings', page.url());

  // 9. Unknown URL → /
  await page.goto(BASE + '/nonexistent-xyz', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  record('unknown-redirects-home', new URL(page.url()).pathname === '/', page.url());

  // 10. Landing immune to app dark mode
  await page.goto(BASE + '/app', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.locator('button[title*="dark" i]').first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const heroBg = await page.evaluate(() => {
    const el = document.querySelector('.force-light');
    return el ? getComputedStyle(el).getPropertyValue('--c-bg').trim() : 'missing';
  });
  record('landing-forces-light', heroBg.toUpperCase() === '#F1F5F9', `--c-bg=${heroBg}`);
  await page.screenshot({ path: `${OUT}/L6-landing-while-app-dark.png` });

  // 11. Mobile landing
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/L7-landing-mobile.png`, fullPage: true });
  await page.locator('button[aria-label="Open menu"]').click();
  await page.waitForTimeout(300);
  record('mobile-menu-opens', await page.locator('text=Book a demo').nth(1).isVisible().catch(() => false));
  await page.screenshot({ path: `${OUT}/L8-landing-mobile-menu.png` });

  await browser.close();

  const passed = results.filter((r) => r.ok).length;
  console.log(`\n${passed}/${results.length} checks passed`);
  if (passed < results.length) process.exitCode = 1;
}

run().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
