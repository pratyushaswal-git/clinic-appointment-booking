import { LayoutGrid, Calendar, List } from 'lucide-react';
import { clsx } from 'clsx';
import { useUI } from '@/store/ui';

const OPTS = [
  { id: 'week', icon: <LayoutGrid size={14} />, label: 'Week' },
  { id: 'day', icon: <Calendar size={14} />, label: 'Day' },
  { id: 'agenda', icon: <List size={14} />, label: 'Agenda' },
] as const;

export function ViewSwitcher() {
  const current = useUI((s) => s.calendarView);
  const set = useUI((s) => s.setCalendarView);
  return (
    <div className="inline-flex p-[3px] bg-bg border border-border rounded-[9px]">
      {OPTS.map((o) => (
        <button
          key={o.id}
          onClick={() => set(o.id)}
          className={clsx(
            'inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all',
            current === o.id
              ? 'bg-surface text-ink shadow-sm'
              : 'bg-transparent text-ink-2'
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
