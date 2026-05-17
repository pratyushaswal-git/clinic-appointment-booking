// One-shot icon generator. Reads public/favicon.svg, renders PNG variants
// for the PWA manifest and the iOS apple-touch-icon. Run with:
//   node scripts/generate-icons.mjs
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const svg = readFileSync(resolve(root, 'public/favicon.svg'));

const targets = [
  { size: 192, file: 'public/icons/icon-192.png' },
  { size: 512, file: 'public/icons/icon-512.png' },
  // Maskable variant — same artwork but with extra safe-area padding implied
  // by manifest "purpose: maskable"; the favicon already has a rounded
  // background rect filling the canvas so it tolerates Android's masking.
  { size: 512, file: 'public/icons/icon-512-maskable.png' },
  // iOS apple-touch-icon — recommended 180x180
  { size: 180, file: 'public/icons/apple-touch-icon.png' },
];

for (const { size, file } of targets) {
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(resolve(root, file));
  console.log(`✓ ${file} (${size}×${size})`);
}
