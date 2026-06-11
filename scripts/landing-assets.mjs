// Copies the subset of brochure screenshots used by the marketing landing
// page into public/landing/, downscaled with sharp to keep page weight sane.
//
// Prerequisite: docs/brochure-assets/ populated via `npm run brochure:screens`.
// Usage: npm run landing:assets

import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const SRC = 'docs/brochure-assets';
const OUT = 'public/landing';

// name → target width in px (source PNGs are 2x DPR: desktop 2880w, mobile 780w)
const ASSETS = {
  'dashboard-week.png': 1600,
  'dashboard-day.png': 1600,
  'booking-search.png': 1600,
  'booking-new-patient.png': 1600,
  'appt-detail.png': 1600,
  'patients-list.png': 1600,
  'patient-detail.png': 1600,
  'settings-hours.png': 1600,
  'dashboard-dark.png': 1600,
  'm-dashboard-day.png': 640,
  'm-booking.png': 640,
  'm-patients.png': 640,
  'm-dashboard-dark.png': 640,
};

await mkdir(OUT, { recursive: true });

for (const [name, width] of Object.entries(ASSETS)) {
  const src = `${SRC}/${name}`;
  if (!existsSync(src)) {
    console.error(`✗ missing ${src} — run \`npm run brochure:screens\` first`);
    process.exitCode = 1;
    continue;
  }
  const out = `${OUT}/${name}`;
  await sharp(src).resize({ width, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(out);
  console.log(`✓ ${out} (${width}w)`);
}
