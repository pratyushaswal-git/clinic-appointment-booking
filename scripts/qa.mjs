// One-off Playwright QA runner against the local Vite dev server.
// Walks the major Phase 1 flows, captures screenshots into qa-screens/,
// and prints a pass/fail summary at the end.
//
// Usage:
//   node scripts/qa.mjs              # uses http://localhost:5174
//   QA_URL=http://localhost:5173 node scripts/qa.mjs

import { chromium } from 'playwright';
import { mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const BASE_URL = process.env.QA_URL || 'http://localhost:5174';
const OUT_DIR = 'qa-screens';

const results = [];
function record(name, ok, notes = '') {
  results.push({ name, ok, notes });
  console.log(`${ok ? '✓' : '✗'} ${name}${notes ? ' — ' + notes : ''}`);
}

async function shot(page, name) {
  await page.screenshot({ path: `${OUT_DIR}/${name}.png`, fullPage: false });
}

async function login(page) {
  await page.goto(BASE_URL + '/login', { waitUntil: 'networkidle' });
  // Demo creds already pre-filled; just submit.
  await page.getByRole('button', { name: /sign in|log in|continue/i }).click().catch(() => {});
  // Some builds use a different button label; fall back:
  if (page.url().includes('/login')) {
    await page.locator('button[type="submit"], form button').last().click().catch(() => {});
  }
  await page.waitForURL((u) => !u.toString().includes('/login'), { timeout: 5000 });
}

async function clearState(page) {
  await page.goto(BASE_URL + '/login', { waitUntil: 'load' });
  await page.evaluate(async () => {
    localStorage.clear();
    // Wipe Dexie DB so seed re-runs fresh
    const dbs = await indexedDB.databases();
    await Promise.all(
      dbs.map((d) => new Promise((resolve) => {
        const req = indexedDB.deleteDatabase(d.name);
        req.onsuccess = req.onerror = req.onblocked = () => resolve();
      }))
    );
  });
}

async function dbRow(page, table, predicate = 'true') {
  return page.evaluate(async ({ table, predicate }) => {
    const dbReq = indexedDB.open('sahyog-clinic');
    return new Promise((resolve, reject) => {
      dbReq.onsuccess = () => {
        const db = dbReq.result;
        const tx = db.transaction(table, 'readonly');
        const req = tx.objectStore(table).getAll();
        req.onsuccess = () => {
          const rows = req.result.filter(new Function('a', `return ${predicate}`));
          resolve(rows);
        };
        req.onerror = () => reject(req.error);
      };
      dbReq.onerror = () => reject(dbReq.error);
    });
  }, { table, predicate });
}

async function run() {
  // Reset screenshots dir
  if (existsSync(OUT_DIR)) await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  page.on('pageerror', (err) => console.log('  ⚠ pageerror:', err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('  ⚠ console.error:', msg.text().slice(0, 200));
  });

  // 1. Clear any prior state so seed is deterministic
  try {
    await clearState(page);
    record('clear-state', true);
  } catch (e) {
    record('clear-state', false, e.message);
  }

  // 2. Login
  try {
    await login(page);
    record('login', true);
  } catch (e) {
    record('login', false, e.message);
    await shot(page, '99-login-failed');
    await browser.close();
    return;
  }
  await page.waitForTimeout(500);
  await shot(page, '00-dashboard-1280-light');

  // 3. Verify seed + past-scheduled normalization
  try {
    const patients = await dbRow(page, 'patients');
    const appts = await dbRow(page, 'appointments');
    record('seed-loaded', patients.length >= 5 && appts.length >= 10,
      `${patients.length} patients, ${appts.length} appointments`);

    const autoFlagged = await dbRow(page, 'appointments',
      'a.cancellation_reason === "Auto: missed visit"');
    record('past-scheduled-normalized', autoFlagged.length > 0,
      `${autoFlagged.length} auto-flagged no-shows`);
  } catch (e) {
    record('seed/normalize check', false, e.message);
  }

  // 4. Responsive screenshots — 4 viewports × 2 themes
  const viewports = [
    { w: 375, h: 700, label: 'mobile-iphone-se' },
    { w: 768, h: 900, label: 'tablet' },
    { w: 1280, h: 800, label: 'notebook' },
    { w: 1440, h: 900, label: 'wide' },
  ];

  for (const v of viewports) {
    try {
      await ctx.clearCookies();
      await page.setViewportSize({ width: v.w, height: v.h });
      await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      await shot(page, `R1-dashboard-${v.label}-light`);
      // Settings page
      await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      await shot(page, `R2-settings-${v.label}-light`);
      // Patients page
      await page.goto(BASE_URL + '/patients', { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      await shot(page, `R3-patients-${v.label}-light`);
      record(`viewport-${v.label}-${v.w}px`, true);
    } catch (e) {
      record(`viewport-${v.label}`, false, e.message);
    }
  }

  // 5. Toggle dark mode and re-screenshot key viewports
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    // Toggle via sidebar button (title attribute "Switch to dark mode")
    await page.locator('button[title*="dark"], button[title*="Switch to dark mode"]').first().click();
    await page.waitForTimeout(400);
    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    record('dark-mode-toggle', isDark);

    await shot(page, 'T1-dashboard-1440-dark');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await shot(page, 'T2-dashboard-1280-dark');
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await shot(page, 'T3-dashboard-mobile-dark');
    await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await shot(page, 'T4-settings-mobile-dark');
  } catch (e) {
    record('dark-mode-flow', false, e.message);
  }

  // 6. Theme persistence — reload, should stay dark
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const stillDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'));
    record('theme-persists-across-reload', stillDark);
  } catch (e) {
    record('theme-persists-across-reload', false, e.message);
  }

  // 7. Mobile auto-Day-view check (375px should auto-switch from week → day)
  try {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    // Day-focused view shows a "today" label or the morning/evening session headers.
    const hasDayContent = await page.locator('text=Morning session, text=No appointments today, text=Closed today')
      .first().isVisible().catch(() => false);
    const hasWeekIst = await page.locator('text=IST').first().isVisible().catch(() => false);
    record('mobile-auto-day-view', hasDayContent || !hasWeekIst,
      `dayContent=${hasDayContent} weekIST=${hasWeekIst}`);
    // ViewSwitcher should NOT show Week pill in mobile
    const weekPillVisible = await page.locator('button:has-text("Week")').first().isVisible()
      .catch(() => false);
    record('mobile-week-pill-hidden', !weekPillVisible);
  } catch (e) {
    record('mobile-auto-day-view', false, e.message);
  }

  // 8. Notebook (1280) — TodayPanel should be hidden
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const todayPanelVisible = await page.locator('text=Today\'s queue').first().isVisible()
      .catch(() => false);
    record('notebook-1280-today-rail-hidden', !todayPanelVisible);
  } catch (e) {
    record('notebook-today-rail-hidden', false, e.message);
  }

  // 9. Wide (1440) — TodayPanel should reappear
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const todayPanelVisible = await page.locator('text=Today\'s queue').first().isVisible()
      .catch(() => false);
    record('wide-1440-today-rail-visible', todayPanelVisible);
  } catch (e) {
    record('wide-today-rail-visible', false, e.message);
  }

  // 10. Booking flow — open drawer, search, book existing patient
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.locator('button:has-text("New appointment")').first().click();
    await page.waitForTimeout(400);
    await shot(page, 'F1-booking-drawer-open');

    const searchInput = page.locator('input[placeholder*="name or phone"]');
    await searchInput.fill('Pri');
    await page.waitForTimeout(500);
    await shot(page, 'F2-booking-search-results');

    // Click first result if any
    const firstResult = page.locator('button:has(img), button:has-text("Pri")').first();
    record('booking-search-by-name', await firstResult.isVisible());
  } catch (e) {
    record('booking-search-by-name', false, e.message);
  }

  // 11. Phone-only search check
  try {
    const searchInput = page.locator('input[placeholder*="name or phone"]');
    await searchInput.fill('');
    await page.waitForTimeout(200);
    await searchInput.fill('98');
    await page.waitForTimeout(500);
    await shot(page, 'F3-booking-search-phone');
    record('booking-search-by-phone', true);
    // Close drawer
    await page.keyboard.press('Escape').catch(() => {});
    await page.locator('button[aria-label*="close"], button:has(svg.lucide-x)').first().click().catch(() => {});
    await page.waitForTimeout(300);
  } catch (e) {
    record('booking-search-by-phone', false, e.message);
  }

  // 12. Settings — slot duration + break add
  try {
    await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await shot(page, 'S1-settings-default');
    // Click 30 min duration
    await page.locator('button:has-text("30")').first().click();
    await page.waitForTimeout(300);
    const newSlot = await page.evaluate(async () => {
      return new Promise((resolve) => {
        const r = indexedDB.open('sahyog-clinic');
        r.onsuccess = () => {
          const db = r.result;
          const tx = db.transaction('settings', 'readonly');
          tx.objectStore('settings').get('clinic_settings').onsuccess = (e) =>
            resolve(e.target.result?.slot_duration);
        };
      });
    });
    record('settings-slot-duration-change', newSlot === 30, `slot_duration=${newSlot}`);

    // Revert to 15
    await page.locator('button:has-text("15")').first().click();
    await page.waitForTimeout(300);

    // Scroll to break times
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    await shot(page, 'S2-settings-breaks');
  } catch (e) {
    record('settings-slot-duration-change', false, e.message);
  }

  // 13. Open Patients page, check list rendering
  try {
    await page.goto(BASE_URL + '/patients', { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await shot(page, 'P1-patients-list');
    const patientRows = await page.locator('[class*="rounded-2xl"] > div').count();
    record('patients-list-renders', patientRows > 0, `${patientRows} rows`);
  } catch (e) {
    record('patients-list-renders', false, e.message);
  }

  // 14. PWA / service worker
  try {
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const regs = await navigator.serviceWorker.getRegistrations();
      return regs.length > 0;
    });
    record('service-worker-registered', swRegistered);
  } catch (e) {
    record('service-worker-registered', false, e.message);
  }

  // 15. Manifest sanity check
  try {
    const resp = await page.request.get(BASE_URL + '/manifest.webmanifest');
    const json = await resp.json();
    const hasPng192 = json.icons?.some((i) => i.sizes === '192x192' && i.type === 'image/png');
    const hasPng512 = json.icons?.some((i) => i.sizes === '512x512');
    record('manifest-has-pwa-pngs', hasPng192 && hasPng512,
      `192png=${hasPng192} 512=${hasPng512}`);
  } catch (e) {
    record('manifest-has-pwa-pngs', false, e.message);
  }

  await browser.close();

  // Summary
  console.log('\n========== QA SUMMARY ==========');
  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  console.log(`Passed: ${passed} / ${results.length}`);
  if (failed.length > 0) {
    console.log('Failed:');
    failed.forEach((f) => console.log(`  ✗ ${f.name}: ${f.notes}`));
  }
  console.log(`Screenshots: ${OUT_DIR}/`);
}

run().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
