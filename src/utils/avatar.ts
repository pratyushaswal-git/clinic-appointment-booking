export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function avatarTint(name: string): { bg: string; fg: string } {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = ((h * 31) + name.charCodeAt(i)) | 0;
  const hue = Math.abs(h) % 360;
  return { bg: `oklch(0.92 0.04 ${hue})`, fg: `oklch(0.4 0.08 ${hue})` };
}
