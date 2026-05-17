import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      toggle: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (t) => set({ theme: t }),
    }),
    { name: 'sahyog-theme' }
  )
);

/**
 * Apply the persisted theme to the <html> element BEFORE the React tree
 * renders so there's no flash-of-light. Reads localStorage directly.
 */
export function applyInitialTheme() {
  try {
    const raw = localStorage.getItem('sahyog-theme');
    if (!raw) return;
    const parsed = JSON.parse(raw);
    const t = parsed?.state?.theme;
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch {
    // ignore
  }
}
