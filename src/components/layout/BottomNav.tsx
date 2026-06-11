import { Calendar, Users, Settings as SettingsIcon, List } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface Tab {
  to: string;
  end?: boolean;
  label: string;
  icon: ReactNode;
}

const TABS: Tab[] = [
  { to: '/app', end: true, label: 'Today', icon: <Calendar size={20} /> },
  { to: '/app/calendar', label: 'Upcoming', icon: <List size={20} /> },
  { to: '/app/patients', label: 'Patients', icon: <Users size={20} /> },
  { to: '/app/settings', label: 'More', icon: <SettingsIcon size={20} /> },
];

export function BottomNav() {
  return (
    <nav className="md:hidden fixed left-0 right-0 bottom-0 bg-surface border-t border-border flex justify-around px-2.5 pt-2 pb-5 z-30">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center gap-0.5 flex-1 py-1.5 px-3.5',
              isActive ? 'text-primary' : 'text-ink-3'
            )
          }
        >
          {t.icon}
          <span className="text-[10.5px] font-semibold">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
