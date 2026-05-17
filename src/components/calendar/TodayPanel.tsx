import { useMemo } from 'react';
import { Coffee } from 'lucide-react';
import { useAppointments, useAllPatients } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/shared/EmptyState';
import { STATUS_META } from '@/constants';
import { fmt12, todayISO } from '@/utils/dateUtils';

export function TodayPanel() {
  const appts = useAppointments();
  const patients = useAllPatients();
  const openAppt = useUI((s) => s.openAppt);
  const today = todayISO();

  const ordered = useMemo(
    () =>
      appts
        .filter((a) => a.date === today && a.status !== 'cancelled')
        .sort((a, b) => a.time_slot.localeCompare(b.time_slot)),
    [appts, today]
  );

  const upcoming = ordered.find((a) => ['scheduled', 'arrived'].includes(a.status));
  const patientMap = new Map(patients.map((p) => [p.id, p]));

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden flex flex-col min-h-0">
      <div className="px-4 pt-3.5 pb-3 border-b border-border">
        <div className="text-[14px] font-bold text-ink">Today's queue</div>
        <div className="text-[11.5px] text-ink-3 mt-0.5">
          {ordered.length} total ·{' '}
          {ordered.filter((a) => ['arrived', 'in_consultation'].includes(a.status)).length} in clinic
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-2">
        {ordered.map((a) => {
          const p = patientMap.get(a.patient_id);
          if (!p) return null;
          const isNext = a === upcoming;
          const m = STATUS_META[a.status];
          return (
            <div
              key={a.id}
              onClick={() => openAppt(a.id)}
              className="relative flex items-center gap-2.5 px-2.5 py-2.5 rounded-[9px] cursor-pointer mb-0.5 transition-colors"
              style={{
                background: isNext ? 'var(--c-primary-tint)' : 'transparent',
                border: `1px solid ${isNext ? 'var(--c-primary-light)' : 'transparent'}`,
              }}
              onMouseEnter={(e) => {
                if (!isNext) e.currentTarget.style.background = 'var(--c-bg)';
              }}
              onMouseLeave={(e) => {
                if (!isNext) e.currentTarget.style.background = 'transparent';
              }}
            >
              <span className="font-mono text-[11.5px] tabular-nums text-ink-2 w-[50px] font-semibold">
                {fmt12(a.time_slot)}
              </span>
              <Avatar name={p.name} size={26} />
              <div className="flex-1 min-w-0">
                <div className="text-[12.5px] font-semibold text-ink truncate">{p.name}</div>
                <div className="text-[10.5px] font-semibold mt-px" style={{ color: m.color }}>
                  {m.label}
                </div>
              </div>
            </div>
          );
        })}
        {ordered.length === 0 && (
          <EmptyState
            icon={<Coffee size={18} />}
            title="No appointments today"
            description="Enjoy the breather — or book a new patient in."
            size="sm"
          />
        )}
      </div>

      {upcoming && (
        <div className="px-4 py-3 border-t border-border bg-bg flex items-center gap-2.5">
          <div
            className="w-1.5 h-1.5 rounded-full bg-primary"
            style={{ boxShadow: '0 0 0 4px var(--c-primary-light)' }}
          />
          <div className="flex-1 text-[11.5px] text-ink-2">
            <b className="text-ink">Next up:</b>{' '}
            {patientMap.get(upcoming.patient_id)?.name.split(' ')[0]} · {fmt12(upcoming.time_slot)}
          </div>
        </div>
      )}
    </div>
  );
}
