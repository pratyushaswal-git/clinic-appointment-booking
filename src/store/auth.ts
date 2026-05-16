import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  authed: boolean;
  login: (u: string, p: string) => boolean;
  logout: () => void;
}

const ADMIN_USER = import.meta.env.VITE_APP_ADMIN_USERNAME ?? 'admin';
const ADMIN_PASS = import.meta.env.VITE_APP_ADMIN_PASSWORD ?? 'clinic123';

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      authed: false,
      login: (u, p) => {
        const ok = u === ADMIN_USER && p === ADMIN_PASS;
        if (ok) set({ authed: true });
        return ok;
      },
      logout: () => set({ authed: false }),
    }),
    { name: 'sahyog-auth' }
  )
);
