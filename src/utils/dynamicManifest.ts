/**
 * Generates a Web App Manifest from the user-configured clinic name and
 * injects it as a blob: URL into the document's <link rel="manifest"> tag.
 *
 * Why: vite-plugin-pwa bakes the manifest at build time with the static
 * "Sahyog Clinic" name. If the doctor renames their clinic from Settings,
 * the home-screen install would still say "Sahyog Clinic". By replacing
 * the manifest link with a dynamic blob URL whenever clinic_name changes,
 * subsequent "Add to Home Screen" actions use the new name.
 *
 * Caveats:
 *  - Existing installs on iOS retain the original name; the user must
 *    re-add the app from Safari to pick up the new label.
 *  - The blob URL approach is supported by Chrome, Edge, Safari, Firefox
 *    (manifest parsing happens at install time, not on every request).
 */

const STATIC_FIELDS = {
  description: 'Clinic appointment management — fast, offline-ready.',
  theme_color: '#0D9488',
  background_color: '#F8FAFC',
  display: 'standalone' as const,
  start_url: '/app',
  scope: '/app',
  icons: [
    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' as const },
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' as const },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' as const },
    { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' as const },
  ],
};

let lastBlobUrl: string | null = null;
let lastClinicName: string | null = null;

export function setManifestForClinic(clinicName: string): void {
  const name = clinicName.trim() || 'Clinic';
  if (name === lastClinicName) return;
  lastClinicName = name;

  const manifest = {
    name,
    short_name: shortenName(name),
    ...STATIC_FIELDS,
  };

  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
  const url = URL.createObjectURL(blob);

  let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'manifest';
    document.head.appendChild(link);
  }
  link.href = url;

  // Also update the iOS standalone title meta so the home-screen label matches
  let titleMeta = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-title"]');
  if (!titleMeta) {
    titleMeta = document.createElement('meta');
    titleMeta.name = 'apple-mobile-web-app-title';
    document.head.appendChild(titleMeta);
  }
  titleMeta.content = shortenName(name);

  // Update the document title prefix for browser tabs
  if (!document.title.includes(name)) {
    document.title = `${name} — Appointments`;
  }

  if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
  lastBlobUrl = url;
}

function shortenName(name: string): string {
  // Used for short_name and iOS home-screen label — limit ~12 chars
  if (name.length <= 12) return name;
  const firstWord = name.split(/\s+/)[0];
  return firstWord.slice(0, 12);
}
