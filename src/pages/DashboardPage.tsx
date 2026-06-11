import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Topbar } from '@/components/shared/Topbar';
import { StatCard } from '@/components/shared/StatCard';
import { Button } from '@/components/ui/Button';
import { WeekGrid } from '@/components/calendar/WeekGrid';
import { DayFocused } from '@/components/calendar/DayFocused';
import { AgendaList } from '@/components/calendar/AgendaList';
import { TodayPanel } from '@/components/calendar/TodayPanel';
import { ViewSwitcher } from '@/components/calendar/ViewSwitcher';
import { useAppointments } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { fmtDateLong, todayISO } from '@/utils/dateUtils';

export function DashboardPage() {
  const view = useUI((s) => s.calendarView);
  const setView = useUI((s) => s.setCalendarView);
  const openBooking = useUI((s) => s.openBooking);
  const appts = useAppointments();
  const today = todayISO();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isBelowNb = useMediaQuery('(max-width: 1439px)');

  // Week view is unreadable below md — auto-switch to Day. The ViewSwitcher
  // also hides the Week pill on mobile, so the user can't re-trigger it.
  useEffect(() => {
    if (isMobile && view === 'week') setView('day');
  }, [isMobile, view, setView]);

  // Bottom-nav routing: the "Today" and "Calendar" tabs both point at
  // DashboardPage but should feel distinct on mobile. We use the pathname
  // as the trigger so manual ViewSwitcher changes in between aren't lost.
  useEffect(() => {
    if (!isMobile) return;
    if (location.pathname === '/app/calendar') setView('agenda');
    else if (location.pathname === '/app') setView('day');
  }, [location.pathname, isMobile, setView]);

  const showTodayRail = view !== 'agenda' && !isBelowNb;

  const todayAppts = appts.filter((a) => a.date === today && a.status !== 'cancelled');
  const completed = todayAppts.filter((a) => a.status === 'completed').length;
  const pending = todayAppts.filter((a) =>
    ['scheduled', 'arrived', 'in_consultation'].includes(a.status)
  ).length;
  const unpaid = todayAppts.filter((a) => a.payment_status === 'unpaid').length;

  return (
    <div className="flex flex-col h-full min-h-0">
      <Topbar
        title="Today's schedule"
        subtitle={`${fmtDateLong(today)} — ${todayAppts.length} appointments`}
        right={
          <>
            <div className="hidden md:block">
              <ViewSwitcher />
            </div>
            <Button
              variant="secondary"
              icon={<Search size={15} />}
              onClick={() => navigate('/app/patients')}
              className="hidden lg:inline-flex"
            >
              Patients
            </Button>
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => openBooking()}>
              <span className="hidden sm:inline">New appointment</span>
              <span className="sm:hidden">New</span>
            </Button>
          </>
        }
      />

      <div className="flex gap-3 px-4 md:px-7 pt-4 overflow-x-auto">
        <StatCard label="Today" value={todayAppts.length} sub="total" />
        <StatCard label="Completed" value={completed} accent="var(--c-success)" sub="appointments" />
        <StatCard label="Pending" value={pending} accent="var(--c-primary)" sub="remaining" />
        <StatCard label="Unpaid" value={unpaid} accent="#B45309" sub="visits" />
      </div>

      <div
        className="flex-1 min-h-0 grid gap-4 p-4 bg-bg overflow-hidden"
        style={{
          gridTemplateColumns: showTodayRail ? 'minmax(0, 1fr) 320px' : '1fr',
        }}
      >
        <div className="bg-surface border border-border rounded-2xl overflow-hidden flex flex-col min-h-0">
          {view === 'week' && <WeekGrid />}
          {view === 'day' && <DayFocused />}
          {view === 'agenda' && <AgendaList />}
        </div>
        {showTodayRail && (
          <div className="flex flex-col min-h-0">
            <TodayPanel />
          </div>
        )}
      </div>
    </div>
  );
}
