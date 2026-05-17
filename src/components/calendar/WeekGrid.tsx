import { useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { addDays, startOfWeek } from 'date-fns';
import { useAppointments, useAllPatients, useSettings } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { fmt12, fmtISO, getWeekDates, parseISO, todayISO } from '@/utils/dateUtils';
import { DAY_SHORT, MONTH_SHORT, STATUS_META } from '@/constants';
import { isPastSlot, slotsForDate } from '@/utils/slotUtils';
import { Button } from '@/components/ui/Button';
import type { Appointment, Patient } from '@/types';

export function WeekGrid() {
  const settings = useSettings();
  const appts = useAppointments();
  const patients = useAllPatients();
  const openBooking = useUI((s) => s.openBooking);
  const openAppt = useUI((s) => s.openAppt);
  const today = todayISO();
  const [anchor, setAnchor] = useState<string>(today);
  const week = useMemo(() => getWeekDates(parseISO(anchor)), [anchor]);
  const currentWeekMonday = fmtISO(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const anchorMonday = week[0];
  const isCurrentWeek = anchorMonday === currentWeekMonday;

  const allSlots = useMemo(() => {
    const set = new Set<string>();
    for (const iso of week) {
      for (const t of slotsForDate(iso, settings)) set.add(t);
    }
    return [...set].sort();
  }, [week, settings]);

  const patientMap = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);

  function shiftWeek(weeks: number) {
    setAnchor(fmtISO(addDays(parseISO(anchorMonday), weeks * 7)));
  }

  const weekStart = parseISO(week[0]);
  const weekEnd = parseISO(week[6]);
  const sameMonth = weekStart.getMonth() === weekEnd.getMonth();
  const rangeLabel = sameMonth
    ? `${MONTH_SHORT[weekStart.getMonth()]} ${weekStart.getDate()} – ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`
    : `${MONTH_SHORT[weekStart.getMonth()]} ${weekStart.getDate()} – ${MONTH_SHORT[weekEnd.getMonth()]} ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-surface gap-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" icon={<ChevronLeft size={16} />} onClick={() => shiftWeek(-1)} />
          <div className="text-[13.5px] font-bold text-ink min-w-[170px] text-center">{rangeLabel}</div>
          <Button variant="ghost" size="sm" icon={<ChevronRight size={16} />} onClick={() => shiftWeek(1)} />
        </div>
        {!isCurrentWeek && (
          <Button variant="secondary" size="sm" onClick={() => setAnchor(today)}>
            Today
          </Button>
        )}
      </div>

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
              className={clsx('px-2.5 pt-2.5 pb-3 border-l border-border')}
              style={isToday ? { background: 'var(--c-primary)', color: '#fff' } : undefined}
            >
              <div
                className={clsx(
                  'text-[10.5px] uppercase tracking-wider font-semibold',
                  isToday ? 'text-white opacity-90' : 'text-ink-3'
                )}
              >
                {DAY_SHORT[d.getDay()]}{isToday && ' · TODAY'}
              </div>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span
                  className={clsx(
                    'font-mono text-[19px] font-semibold tracking-tight',
                    isToday ? 'text-white' : 'text-ink'
                  )}
                >
                  {String(d.getDate()).padStart(2, '0')}
                </span>
                <span className={clsx('text-[11px]', isToday ? 'text-white opacity-85' : 'text-ink-3')}>
                  {MONTH_SHORT[d.getMonth()]}
                </span>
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
                  const daySlots = slotsForDate(iso, settings);
                  const inRange = daySlots.includes(slot);
                  const appt = appts.find(
                    (a) => a.date === iso && a.time_slot === slot && a.status !== 'cancelled'
                  );
                  const past = isPastSlot(iso, slot);
                  return (
                    <WeekCell
                      key={iso + slot}
                      iso={iso}
                      slot={slot}
                      inRange={inRange}
                      past={past}
                      appt={appt}
                      patient={appt ? patientMap.get(appt.patient_id) : undefined}
                      isToday={iso === today}
                      onClick={() => {
                        if (appt) openAppt(appt.id);
                        else if (inRange && !past) openBooking({ date: iso, slot });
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
  past: boolean;
  appt?: Appointment;
  patient?: Patient;
  isToday: boolean;
  onClick: () => void;
}

function WeekCell({ inRange, past, appt, patient, isToday, slot, onClick }: CellProps) {
  const isHour = slot.endsWith(':00');
  const baseStyle: React.CSSProperties = {
    minHeight: 42,
    padding: 3,
    borderTop: isHour ? '1px solid var(--c-border)' : '1px dashed var(--c-border)',
    borderLeft: '1px solid var(--c-border)',
    background: isToday ? 'var(--c-today-tint)' : 'var(--c-surface)',
    cursor: inRange && !past ? 'pointer' : 'default',
    position: 'relative',
  };

  if (!inRange) {
    return (
      <div
        style={{
          ...baseStyle,
          background:
            'repeating-linear-gradient(135deg, var(--c-hatch-a), var(--c-hatch-a) 4px, var(--c-hatch-b) 4px, var(--c-hatch-b) 8px)',
          cursor: 'default',
        }}
      />
    );
  }

  if (past && !appt) {
    return (
      <div
        style={{
          ...baseStyle,
          background:
            'repeating-linear-gradient(135deg, var(--c-hatch-a), var(--c-hatch-a) 4px, var(--c-hatch-b) 4px, var(--c-hatch-b) 8px)',
          cursor: 'not-allowed',
          opacity: 0.7,
        }}
        title="Past time"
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
          e.currentTarget.style.background = 'var(--c-primary-light)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = isToday ? 'var(--c-today-tint)' : 'var(--c-surface)';
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center text-primary-dark opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Plus size={14} />
        </div>
      </div>
    );
  }

  const m = STATUS_META[appt.status];
  const bgByStatus =
    appt.status === 'completed'
      ? 'rgba(16,185,129,0.22)'
      : appt.status === 'in_consultation'
      ? 'rgba(217,119,6,0.25)'
      : appt.status === 'arrived'
      ? 'rgba(2,132,199,0.22)'
      : appt.status === 'no_show'
      ? 'rgba(239,68,68,0.20)'
      : 'rgba(13,148,136,0.18)';

  const shortName = formatShortName(patient?.name);
  const isPatientDeleted = !!patient?.is_deleted;

  return (
    <div style={baseStyle} onClick={onClick}>
      <div
        className="h-full rounded-md px-1.5 py-1 flex flex-col gap-px overflow-hidden"
        style={{ background: bgByStatus, borderLeft: `3px solid ${m.color}` }}
      >
        <div className="text-[11.5px] font-bold text-ink truncate leading-tight">
          {shortName}
          {isPatientDeleted && <span className="text-ink-3 font-normal ml-1">(deleted)</span>}
        </div>
        <div className="text-[10px] text-ink-2 truncate leading-tight">{appt.reason}</div>
      </div>
    </div>
  );
}

function formatShortName(name: string | undefined): string {
  if (!name) return '—';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0]}.`;
}
