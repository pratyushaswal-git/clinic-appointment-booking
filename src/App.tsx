import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { PatientsPage } from '@/pages/PatientsPage';
import { PatientDetailPage } from '@/pages/PatientDetailPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/store/theme';

const LandingPage = lazy(() => import('@/pages/landing/LandingPage'));
const TermsPage = lazy(() => import('@/pages/landing/TermsPage'));
const PrivacyPage = lazy(() => import('@/pages/landing/PrivacyPage'));
const BookDemoPage = lazy(() => import('@/pages/landing/BookDemoPage'));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const authed = useAuth((s) => s.authed);
  if (!authed) return <Navigate to="/app/login" replace />;
  return <>{children}</>;
}

const lazyFallback = (
  <div className="w-screen h-screen flex items-center justify-center bg-bg text-ink-3 text-sm">
    Loading…
  </div>
);

export default function App() {
  const theme = useTheme((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <BrowserRouter>
      <Suspense fallback={lazyFallback}>
        <Routes>
          <Route index element={<LandingPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="book-demo" element={<BookDemoPage />} />
          <Route path="app/login" element={<LoginPage />} />
          <Route
            path="app"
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
      </Suspense>
    </BrowserRouter>
  );
}
