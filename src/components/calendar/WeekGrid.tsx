import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { useAppointments, usePatients, useSettings } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { fmt12, getWeekDates, parseISO, todayISO } from '@/utils/dateUtils';
import { DAY_SHORT, MONTH_SHORT, STATUS_META } from '@/constants';
import { blocksForDate, generateSlots, slotsForDate } from '@/utils/slotUtils';
import type { Appointment, Patient } from '@/types';

export function WeekGrid() {
  const settings = useSettings();
  const appts = useAppointments();
  const patients = usePatients();
  const openBooking = useUI((s) => s.openBooking);
  const openAppt = useUI((s) => s.openAppt);
  const today = todayISO();
  const week = useMemo(() => getWeekDates(), []);

  const allSlots = useMemo(() => {
    const set = new Set<string>();
    for (const iso of week) {
      for (const t of slotsForDate(iso, settings)) set.add(t);
    }
    return [...set].sort();
  }, [week, settings]);

  const patientMap = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div
        className="grid border-b border-border bg-surface shrink-0"
        style={{ gridTemplateColumns: '62px repeat(7, minmax(0, 1fr))' }}
      >
        <div className="px-2 pt-3 pb-3 text-[11px] uppercase tracking-wider font-semibold text-ink-3">
          IST
        </div>
        {week.map((iso) => {
          const d = parseISO(iso);
          const isToday = iso === today;
          return (
            <div
              key={iso}
              className={clsx('px-2.5 pt-2.5 pb-3 border-l border-border', isToday && 'bg-primary-tint')}
            >
              <div
                className={clsx(
                  'text-[10.5px] uppercase tracking-wider font-semibold',
                  isToday ? 'text-primary-dark' : 'text-ink-3'
                )}
              >
                {DAY_SHORT[d.getDay()]}
              </div>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span
                  className={clsx(
                    'font-mono text-[19px] font-semibold tracking-tight',
                    isToday ? 'text-primary-dark' : 'text-ink'
                  )}
                >
                  {String(d.getDate()).padStart(2, '0')}
                </span>
                <span className="text-[11px] text-ink-3">{MONTH_SHORT[d.getMonth()]}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="grid" style={{ gridTemplateColumns: '62px repeat(7, minmax(0, 1fr))' }}>
          {allSlots.map((slot, rowIdx) => {
            const isHour = slot.endsWith(':00');
            return (
              <div key={slot} className="contents">
                <div
                  className="px-2 pt-1 font-mono text-[10.5px] text-ink-3 tabular-nums"
                  style={{
                    borderTop: isHour ? '1px solid var(--c-border)' : '1px solid transparent',
                    borderBottom: rowIdx === allSlots.length - 1 ? '1px solid var(--c-border)' : 'none',
                    minHeight: 42,
                  }}
                >
                  {isHour && fmt12(slot)}
                </div>
                {week.map((iso) => {
                  const daySlots = generateSlots(blocksForDate(iso, settings), settings.slot_duration);
                  const inRange = daySlots.includes(slot);
                  const appt = appts.find(
                    (a) => a.date === iso && a.time_slot === slot && a.status !== 'cancelled'
                  );
                  return (
                    <WeekCell
                      key={iso + slot}
                      iso={iso}
                      slot={slot}
                      inRange={inRange}
                      appt={appt}
                      patient={appt ? patientMap.get(appt.patient_id) : undefined}
                      isToday={iso === today}
                      onClick={() => {
                        if (appt) openAppt(appt.id);
                        else if (inRange) openBooking({ date: iso, slot });
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface CellProps {
  iso: string;
  slot: string;
  inRange: boolean;
  appt?: Appointment;
  patient?: Patient;
  isToday: boolean;
  onClick: () => void;
}

function WeekCell({ inRange, appt, patient, isToday, slot, onClick }: CellProps) {
  const isHour = slot.endsWith(':00');
  const baseStyle: React.CSSProperties = {
    minHeight: 42,
    padding: 3,
    borderTop: isHour ? '1px solid var(--c-border)' : '1px dashed rgba(226,232,240,0.6)',
    borderLeft: '1px solid var(--c-border)',
    background: isToday ? 'rgba(204,251,241,0.18)' : 'var(--c-surface)',
    cursor: inRange ? 'pointer' : 'default',
    position: 'relative',
  };

  if (!inRange) {
    return (
      <div
        style={{
          ...baseStyle,
          background:
            'repeating-linear-gradient(135deg, #F8FAFC, #F8FAFC 4px, #FFFFFF 4px, #FFFFFF 8px)',
          cursor: 'default',
        }}
      />
    );
  }

  if (!appt) {
    return (
      <div
        style={baseStyle}
        onClick={onClick}
        className="group"
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--c-primary-tint)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = isToday ? 'rgba(204,251,241,0.18)' : 'var(--c-surface)';
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Plus size={14} />
        </div>
      </div>
    );
  }

  const m = STATUS_META[appt.status];
  const bgByStatus =
    appt.status === 'completed'
      ? 'rgba(16,185,129,0.10)'
      : appt.status === 'in_consultation'
      ? 'rgba(217,119,6,0.12)'
      : appt.status === 'arrived'
      ? 'rgba(2,132,199,0.12)'
      : appt.status === 'no_show'
      ? 'rgba(239,68,68,0.10)'
      : 'var(--c-primary-light)';

  return (
    <div style={baseStyle} onClick={onClick}>
      <div
        className="h-full rounded-md px-1.5 py-1 flex flex-col gap-px overflow-hidden"
        style={{ background: bgByStatus, borderLeft: `3px solid ${m.color}` }}
      >
        <div className="text-[11.5px] font-semibold text-ink truncate leading-tight">
          {patient?.name.split(' ')[0]} {patient?.name.split(' ')[1]?.[0]}.
        </div>
        <div className="text-[10px] text-ink-2 truncate leading-tight">{appt.reason}</div>
      </div>
    </div>
  );
}
