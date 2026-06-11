import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { BookingDrawer } from '@/components/appointments/BookingDrawer';
import { AppointmentDetail } from '@/components/appointments/AppointmentDetail';
import { PatientDrawer } from '@/components/patients/PatientDrawer';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Toaster } from '@/components/shared/Toaster';
import { useUI } from '@/store/ui';
import { useSettings } from '@/hooks/useData';
import { setManifestForClinic } from '@/utils/dynamicManifest';
import { seedIfEmpty } from '@/db/seed';
import { normalizePastScheduled } from '@/db/appointments';
import { todayISO } from '@/utils/dateUtils';
import { toast } from '@/store/toast';

// Seed + past-appointment normalization run only when the app shell mounts,
// so landing-page visitors never touch IndexedDB or see the no-show toast.
let dbInitDone = false;

export function AppShell() {
  const bookingOpen = useUI((s) => s.bookingOpen);
  const openApptId = useUI((s) => s.openApptId);
  const editingPatientId = useUI((s) => s.editingPatientId);
  const settings = useSettings();
  const [ready, setReady] = useState(dbInitDone);

  useEffect(() => {
    if (dbInitDone) return;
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
        dbInitDone = true;
        setReady(true);
      }
    })();
  }, []);

  // Keep the PWA manifest (and iOS standalone title) in sync with the
  // doctor-configured clinic name so "Add to Home Screen" uses it.
  useEffect(() => {
    setManifestForClinic(settings.clinic_name);
  }, [settings.clinic_name]);

  if (!ready) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-bg text-ink-3 text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-bg">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 relative pb-14 md:pb-0 overflow-hidden">
        <Outlet />
      </main>
      <BottomNav />
      {bookingOpen && <BookingDrawer />}
      {openApptId && <AppointmentDetail apptId={openApptId} />}
      {editingPatientId && <PatientDrawer />}
      <ConfirmDialog />
      <Toaster />
    </div>
  );
}
