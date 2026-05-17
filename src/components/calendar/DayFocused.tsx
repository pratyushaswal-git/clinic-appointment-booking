import { useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CalendarOff } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAppointments, useAllPatients, useSettings } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { addDays } from 'date-fns';
import {
  DAY_SHORT,
  STATUS_META,
} from '@/constants';
import { fmt12, fmtDateLong, fmtISO, getWeekDates, parseISO, todayISO } from '@/utils/dateUtils';
import { blocksForDate, isPastSlot, slotsForDate } from '@/utils/slotUtils';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { Appointment, Patient, WorkingHourBlock } from '@/types';

export function DayFocused() {
  const settings = useSettings();
  const appts = useAppointments();
  const patients = useAllPatients();
  const today = todayISO();
  const [date, setDate] = useState(today);
  const openBooking = useUI((s) => s.openBooking);
  const openAppt = useUI((s) => s.openAppt);

  const blocks = blocksForDate(date, settings);
  const slots = slotsForDate(date, settings);
  const dayAppts = appts.filter((a) => a.date === date && a.status !== 'cancelled');
  const week = useMemo(() => getWeekDates(parseISO(date)), [date]);

  const morning = slots.filter((s) => s < '13:00');
  const evening = slots.filter((s) => s >= '13:00');

  const patientMap = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);

  function nudge(delta: number) {
    setDate(fmtISO(addDays(parseISO(date), delta)));
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" icon={<ChevronLeft size={16} />} onClick={() => nudge(-1)} />
          <div className="text-center" style={{ width: 240 }}>
            <div className="text-[15px] font-bold text-ink truncate">{fmtDateLong(date)}</div>
            <div className="text-xs text-ink-3 truncate">
              {dayAppts.length} appointments ·{' '}
              {blocks.length ? `${blocks.length} session${blocks.length > 1 ? 's' : ''}` : 'Closed'}
            </div>
          </div>
          <Button variant="ghost" size="sm" icon={<ChevronRight size={16} />} onClick={() => nudge(1)} />
        </div>
        <div className="flex gap-1.5">
          {week.map((iso) => {
            const dd = parseISO(iso);
            const active = iso === date;
            const tdy = iso === today;
            return (
              <button
                key={iso}
                onClick={() => setDate(iso)}
                className="w-[42px] rounded-lg flex flex-col items-center justify-center gap-[3px] py-1.5"
                style={{
                  border: `1px solid ${active ? 'var(--c-primary)' : 'var(--c-border)'}`,
                  background: active ? 'var(--c-primary)' : 'var(--c-surface)',
                  color: active ? '#fff' : 'var(--c-text-2)',
                  cursor: 'pointer',
                  height: 58,
                }}
              >
                <span className="text-[9.5px] font-semibold opacity-80 leading-none">{DAY_SHORT[dd.getDay()]}</span>
                <span className="font-mono text-[13px] font-semibold leading-none">
                  {String(dd.getDate()).padStart(2, '0')}
                </span>
                <span className="text-[8.5px] font-bold leading-none">
                  {tdy && !active ? (
                    <span className="text-primary">today</span>
                  ) : (
                    <span>&nbsp;</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-5">
        {!blocks.length && (
          <EmptyState
            icon={<CalendarOff size={20} />}
            title="Clinic is closed"
            description="No working hours are configured for this day. Open it from Settings → Working hours."
          />
        )}
        {blocks.length > 0 && (
          <>
            <SessionBlock
              title="Morning session"
              block={blocks[0]}
              slots={morning}
              date={date}
              appts={dayAppts}
              patientMap={patientMap}
              onBook={openBooking}
              onOpenAppt={openAppt}
            />
            {evening.length > 0 && blocks[1] && (
              <SessionBlock
                title="Evening session"
                block={blocks[1]}
                slots={evening}
                date={date}
                appts={dayAppts}
                patientMap={patientMap}
                onBook={openBooking}
                onOpenAppt={openAppt}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

interface SessionBlockProps {
  title: string;
  block: WorkingHourBlock;
  slots: string[];
  date: string;
  appts: Appointment[];
  patientMap: Map<string, Patient>;
  onBook: (p: { date: string; slot: string }) => void;
  onOpenAppt: (id: string) => void;
}

function SessionBlock({ title, block, slots, date, appts, patientMap, onBook, onOpenAppt }: SessionBlockProps) {
  return (
    <div className="mt-3 mb-6">
      <div className="flex items-baseline justify-between mb-2.5">
        <div className="text-[13px] font-bold text-ink">{title}</div>
        <div className="font-mono text-[11.5px] text-ink-3">
          {fmt12(block.start)} – {fmt12(block.end)}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {slots.map((slot) => {
          const appt = appts.find((a) => a.time_slot === slot);
          const past = isPastSlot(date, slot);
          if (!appt) {
            if (past) {
              return (
                <div
                  key={slot}
                  className="flex items-center gap-3 px-3.5 py-2.5 border border-dashed border-border rounded-[10px] bg-bg text-left cursor-not-allowed opacity-60"
                  title="Past time"
                >
                  <span className="font-mono text-[13px] text-ink-3 w-16 tabular-nums">
                    {fmt12(slot)}
                  </span>
                  <span className="text-[12.5px] text-ink-3 flex-1">Past</span>
                </div>
              );
            }
            return (
              <button
                key={slot}
                onClick={() => onBook({ date, slot })}
                className="flex items-center gap-3 px-3.5 py-2.5 border border-dashed border-border rounded-[10px] bg-surface cursor-pointer text-left hover:bg-primary-tint hover:border-primary transition-colors"
              >
                <span className="font-mono text-[13px] text-ink-3 w-16 tabular-nums">
                  {fmt12(slot)}
                </span>
                <span className="text-[12.5px] text-ink-3 flex-1">Free · click to book</span>
                <Plus size={14} className="text-primary" />
              </button>
            );
          }
          const p = patientMap.get(appt.patient_id);
          if (!p) return null;
          const m = STATUS_META[appt.status];
          return (
            <button
              key={slot}
              onClick={() => onOpenAppt(appt.id)}
              className="flex items-center gap-3 px-3 py-2.5 border border-border rounded-[10px] bg-surface cursor-pointer text-left shadow-sm hover:brightness-[0.985] transition-all"
              style={{ borderLeft: `3px solid ${m.color}` }}
            >
              <span className="font-mono text-[13px] text-ink w-[60px] tabular-nums font-semibold">
                {fmt12(slot)}
              </span>
              <Avatar name={p.name} size={28} />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-ink truncate">{p.name}</div>
                <div className="text-[11.5px] text-ink-3 truncate">{appt.reason}</div>
              </div>
              <StatusBadge status={appt.status} size="sm" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
