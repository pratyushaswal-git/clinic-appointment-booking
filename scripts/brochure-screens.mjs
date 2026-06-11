// Playwright screenshot capture for the product brochure PDF.
// Walks every major flow on the live Vercel URL at desktop + mobile viewports
// and writes PNGs into docs/brochure-assets/.
//
// Usage:
//   node scripts/brochure-screens.mjs
//   BROCHURE_URL=http://localhost:5174 node scripts/brochure-screens.mjs

import { chromium } from 'playwright';
import { mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const BASE_URL = process.env.BROCHURE_URL || 'https://clinic-appointment-booking-blush.vercel.app';
const OUT_DIR = 'docs/brochure-assets';

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const log = (msg) => console.log(`  ${msg}`);

async function shot(page, name) {
  await page.screenshot({ path: `${OUT_DIR}/${name}.png`, fullPage: false });
  log(`✓ ${name}.png`);
}

async function settle(page, ms = 500) {
  await page.waitForTimeout(ms);
}

async function clearState(page) {
  await page.goto(BASE_URL + '/login', { waitUntil: 'load' });
  await page.evaluate(async () => {
    localStorage.clear();
    const dbs = await indexedDB.databases();
    await Promise.all(
      dbs.map((d) => new Promise((resolve) => {
        const req = indexedDB.deleteDatabase(d.name);
        req.onsuccess = req.onerror = req.onblocked = () => resolve();
      }))
    );
  });
}

async function login(page) {
  await page.goto(BASE_URL + '/login', { waitUntil: 'networkidle' });
  await settle(page, 400);
  // Demo creds are pre-filled; just submit
  await page.getByRole('button', { name: /sign in|log in|continue/i }).click().catch(() => {});
  if (page.url().includes('/login')) {
    await page.locator('button[type="submit"], form button').last().click().catch(() => {});
  }
  await page.waitForURL((u) => !u.toString().includes('/login'), { timeout: 8000 });
  await settle(page, 800); // let seed run + normalization toast settle
}

async function closeAnyToasts(page) {
  // Toasts auto-dismiss after 3.5s; just wait them out + try Esc
  await page.keyboard.press('Escape').catch(() => {});
  await settle(page, 200);
}

async function setDarkMode(page, dark) {
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  if (isDark === dark) return;
  // Try sidebar toggle first (desktop)
  const sidebarBtn = page.locator('button[title*="dark" i], button[title*="light" i]').first();
  if (await sidebarBtn.isVisible().catch(() => false)) {
    await sidebarBtn.click();
  } else {
    // Mobile: go to settings and use the appearance pills
    await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
    await settle(page, 400);
    const pill = page.locator(dark ? 'button:has-text("Dark")' : 'button:has-text("Light")').first();
    await pill.click().catch(() => {});
  }
  await settle(page, 400);
}

async function captureDesktop(ctx) {
  console.log('\n=== Desktop (1440×900) ===');
  const page = await ctx.newPage();
  page.on('pageerror', (err) => console.log('  ⚠', err.message));

  // Clear & login
  await clearState(page);

  // Login screenshot (before submitting)
  await page.goto(BASE_URL + '/login', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'login');

  await login(page);
  await closeAnyToasts(page);

  // Dashboard - week view (default at desktop width)
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 800);
  await closeAnyToasts(page);
  await shot(page, 'dashboard-week');

  // Dashboard - day view
  await page.locator('button:has-text("Day")').first().click().catch(() => {});
  await settle(page, 600);
  await shot(page, 'dashboard-day');

  // Dashboard - agenda
  await page.locator('button:has-text("Agenda")').first().click().catch(() => {});
  await settle(page, 600);
  await shot(page, 'dashboard-agenda');

  // Back to week for subsequent flows
  await page.locator('button:has-text("Week")').first().click().catch(() => {});
  await settle(page, 400);

  // Booking drawer - search
  await page.locator('button:has-text("New appointment")').first().click();
  await settle(page, 600);
  const search = page.locator('input[placeholder*="name or phone"]');
  await search.fill('Pri');
  await settle(page, 600);
  await shot(page, 'booking-search');

  // Booking drawer - new patient form
  await search.fill('');
  await settle(page, 200);
  await search.fill('9876500999'); // a fresh phone unlikely to match
  await settle(page, 600);
  const addNew = page.locator('button:has-text("Add as new patient"), button:has-text("+ Add as new")').first();
  if (await addNew.isVisible().catch(() => false)) {
    await addNew.click();
    await settle(page, 400);
  }
  // Fill name to make the form look populated
  const nameInput = page.locator('input[placeholder*="name" i]').first();
  await nameInput.fill('Anita Verma').catch(() => {});
  await settle(page, 400);
  await shot(page, 'booking-new-patient');

  // Close booking drawer
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button[aria-label*="close" i], button:has(svg.lucide-x)').first().click().catch(() => {});
  await settle(page, 400);

  // Appointment detail - switch to Agenda view (appointments are easy to click there)
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await closeAnyToasts(page);
  await page.locator('button:has-text("Agenda")').first().click().catch(() => {});
  await settle(page, 700);
  // Agenda items are <div class="cursor-pointer"> with a time span inside
  const bookedClicked = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('div.cursor-pointer'));
    const apptItem = items.find((el) => /\d{1,2}:\d{2}/.test(el.textContent || ''));
    if (apptItem) { apptItem.click(); return true; }
    return false;
  });
  if (bookedClicked) {
    await settle(page, 600);
    await shot(page, 'appt-detail');

    // Close the current drawer; we'll capture a different appointment for the cancelled banner
    await page.keyboard.press('Escape').catch(() => {});
    await settle(page, 300);
  }

  // Cancelled/no-show banner — find an existing No-show appointment in the agenda
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 500);
  await page.locator('button:has-text("Agenda")').first().click().catch(() => {});
  await settle(page, 700);
  const noShowClicked = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('div.cursor-pointer'));
    const noShow = items.find((el) => /no-?show/i.test(el.textContent || ''));
    if (noShow) { noShow.click(); return true; }
    return false;
  });
  if (noShowClicked) {
    await settle(page, 700);
    await shot(page, 'appt-cancelled');
    await page.keyboard.press('Escape').catch(() => {});
    await settle(page, 300);
  } else {
    log('⚠ No no-show appointment found for banner shot');
  }

  // Patients list
  await page.goto(BASE_URL + '/patients', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'patients-list');

  // Patient detail - click first patient row (uses navigate(), not <a>)
  const clicked = await page.evaluate(() => {
    // Find a clickable patient row — they're divs with role=button or onClick
    const rows = Array.from(document.querySelectorAll('[class*="cursor-pointer"]'));
    const target = rows.find((el) => el.offsetWidth > 200 && el.offsetHeight > 40);
    if (target) { target.click(); return true; }
    return false;
  });
  if (clicked) {
    await settle(page, 800);
    await shot(page, 'patient-detail');
  }

  // Settings - working hours
  await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'settings-hours');

  // Settings - clinic info tab
  const clinicTab = page.locator('button:has-text("Clinic info"), button:has-text("Clinic")').first();
  if (await clinicTab.isVisible().catch(() => false)) {
    await clinicTab.click();
    await settle(page, 400);
    await shot(page, 'settings-clinic');
  }

  // Dark mode dashboard (one-off)
  await setDarkMode(page, true);
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'dashboard-dark');
  await setDarkMode(page, false);

  await page.close();
}

async function captureMobile(ctx) {
  console.log('\n=== Mobile (390×844) ===');
  const page = await ctx.newPage();
  page.on('pageerror', (err) => console.log('  ⚠', err.message));

  // Login screen mobile
  await page.goto(BASE_URL + '/login', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'm-login');

  await login(page);
  await closeAnyToasts(page);

  // Dashboard auto-forces day view on mobile
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 800);
  await closeAnyToasts(page);
  await shot(page, 'm-dashboard-day');

  // Booking drawer mobile
  await page.locator('button:has-text("New appointment"), button[aria-label*="new" i]').first().click().catch(async () => {
    // Mobile may use a floating + button
    await page.locator('button:has(svg.lucide-plus)').first().click().catch(() => {});
  });
  await settle(page, 600);
  const search = page.locator('input[placeholder*="name or phone"]');
  await search.fill('Pri').catch(() => {});
  await settle(page, 500);
  await shot(page, 'm-booking');
  await page.keyboard.press('Escape').catch(() => {});
  await settle(page, 300);

  // Appointment detail mobile - use agenda view
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await page.locator('button:has-text("Agenda")').first().click().catch(() => {});
  await settle(page, 500);
  const apptItem = page.locator('button:has-text(":")').filter({ hasText: /\d{1,2}:\d{2}/ }).first();
  const bookedClicked = await apptItem.click({ timeout: 4000 }).then(() => true).catch(() => false);
  if (bookedClicked) {
    await settle(page, 600);
    await shot(page, 'm-appt-detail');
    await page.keyboard.press('Escape').catch(() => {});
    await settle(page, 300);
  }

  // Patients mobile
  await page.goto(BASE_URL + '/patients', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'm-patients');

  // Settings mobile
  await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'm-settings');

  // Dark mobile (one-off)
  await setDarkMode(page, true);
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await settle(page, 600);
  await shot(page, 'm-dashboard-dark');
  await setDarkMode(page, false);

  await page.close();
}

async function run() {
  if (existsSync(OUT_DIR)) await rm(OUT_DIR, { recursive: true, force: true });
  await mkdir(OUT_DIR, { recursive: true });

  console.log(`Brochure screenshots → ${OUT_DIR}/`);
  console.log(`Source: ${BASE_URL}`);

  const browser = await chromium.launch({ headless: true });

  const desktopCtx = await browser.newContext({ viewport: DESKTOP, deviceScaleFactor: 2 });
  await captureDesktop(desktopCtx);
  await desktopCtx.close();

  const mobileCtx = await browser.newContext({
    viewport: MOBILE,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await captureMobile(mobileCtx);
  await mobileCtx.close();

  await browser.close();
  console.log('\n✓ All screenshots captured.');
}

run().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
