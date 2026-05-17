import { useMemo } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { useAppointments, useAllPatients } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PaymentBadge } from '@/components/shared/PaymentBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { fmt12, fmtDateLong, todayISO } from '@/utils/dateUtils';
import type { Appointment } from '@/types';

export function AgendaList() {
  const appts = useAppointments();
  const patients = useAllPatients();
  const openAppt = useUI((s) => s.openAppt);
  const openBooking = useUI((s) => s.openBooking);
  const today = todayISO();

  const groups = useMemo(() => {
    const upcoming = appts
      .filter((a) => a.date >= today && a.status !== 'cancelled')
      .sort((a, b) => (a.date + a.time_slot).localeCompare(b.date + b.time_slot));
    const g: Record<string, Appointment[]> = {};
    for (const a of upcoming) (g[a.date] ||= []).push(a);
    return g;
  }, [appts, today]);

  const patientMap = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);

  return (
    <div className="flex-1 overflow-y-auto">
      {Object.entries(groups).map(([iso, items]) => {
        const isToday = iso === today;
        return (
          <div key={iso}>
            <div
              className="sticky top-0 z-10 px-5 pt-3 pb-2 bg-surface border-b border-border flex items-baseline gap-2.5"
            >
              <div
                className={isToday ? 'text-primary-dark text-[14px] font-bold' : 'text-ink text-[14px] font-bold'}
              >
                {isToday ? 'Today' : fmtDateLong(iso)}
              </div>
              <div className="text-xs text-ink-3">{items.length} appointments</div>
            </div>
            <div className="px-3.5 pb-2">
              {items.map((appt) => {
                const p = patientMap.get(appt.patient_id);
                if (!p) return null;
                return (
                  <div
                    key={appt.id}
                    onClick={() => openAppt(appt.id)}
                    className="flex items-center gap-3.5 px-3 py-2.5 rounded-lg cursor-pointer hover:bg-bg transition-colors"
                  >
                    <span className="font-mono text-[13px] tabular-nums text-ink-2 w-[70px] font-semibold">
                      {fmt12(appt.time_slot)}
                    </span>
                    <Avatar name={p.name} size={32} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-semibold text-ink truncate">{p.name}</div>
                      <div className="text-[11.5px] text-ink-3">
                        {appt.reason} · {appt.duration_mins} min
                      </div>
                    </div>
                    <PaymentBadge status={appt.payment_status} size="sm" />
                    <StatusBadge status={appt.status} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {Object.keys(groups).length === 0 && (
        <EmptyState
          icon={<Calendar size={20} />}
          title="No upcoming appointments"
          description="Your schedule is clear. Book a new appointment to get started."
          action={
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => openBooking()}>
              New appointment
            </Button>
          }
        />
      )}
    </div>
  );
}
