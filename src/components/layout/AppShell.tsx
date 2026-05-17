import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { BookingDrawer } from '@/components/appointments/BookingDrawer';
import { AppointmentDetail } from '@/components/appointments/AppointmentDetail';
import { PatientDrawer } from '@/components/patients/PatientDrawer';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Toaster } from '@/components/shared/Toaster';
import { useUI } from '@/store/ui';

export function AppShell() {
  const bookingOpen = useUI((s) => s.bookingOpen);
  const openApptId = useUI((s) => s.openApptId);
  const editingPatientId = useUI((s) => s.editingPatientId);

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
