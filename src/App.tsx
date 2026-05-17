import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { PatientsPage } from '@/pages/PatientsPage';
import { PatientDetailPage } from '@/pages/PatientDetailPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/store/theme';
import { seedIfEmpty } from '@/db/seed';
import { normalizePastScheduled } from '@/db/appointments';
import { todayISO } from '@/utils/dateUtils';
import { toast } from '@/store/toast';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const authed = useAuth((s) => s.authed);
  if (!authed) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const theme = useTheme((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    (async () => {
      try {
        await seedIfEmpty();
        const n = await normalizePastScheduled(todayISO());
        if (n > 0) {
          toast({
            variant: 'info',
            title: `${n} past appointment${n > 1 ? 's' : ''} auto-marked as no-show`,
            description: 'No status update was made after the visit date. Open one to Restore if needed.',
            duration: 6000,
          });
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  if (!ready) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-bg text-ink-3 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="calendar" element={<DashboardPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="patients/:id" element={<PatientDetailPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
