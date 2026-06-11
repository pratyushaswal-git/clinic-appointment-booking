import { Calendar, Users, Settings as SettingsIcon, LogOut, Stethoscope, Sun, Moon } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/store/theme';
import { useAppointments, useSettings } from '@/hooks/useData';
import { todayISO } from '@/utils/dateUtils';
import { SyncRow } from '@/components/shared/SyncIndicator';
import type { ReactNode } from 'react';

interface NavItemProps {
  to: string;
  icon: ReactNode;
  label: string;
  badge?: number;
}

function NavItem({ to, icon, label, badge }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={to === '/app'}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[13.5px] transition-colors',
          isActive
            ? 'bg-primary-tint text-primary-dark font-semibold'
            : 'text-ink-2 font-medium hover:bg-[var(--c-hover-soft)]'
        )
      }
    >
      {({ isActive }) => (
        <>
          <span className={clsx('inline-flex', isActive ? 'text-primary' : 'text-ink-3')}>{icon}</span>
          <span className="flex-1">{label}</span>
          {badge != null && (
            <span
              className={clsx(
                'text-[11px] font-semibold px-1.5 py-px rounded-full tabular-nums',
                isActive ? 'bg-primary text-white' : 'bg-border text-ink-2'
              )}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar() {
  const settings = useSettings();
  const appts = useAppointments();
  const today = todayISO();
  const todayCount = appts.filter((a) => a.date === today && a.status !== 'cancelled').length;
  const logout = useAuth((s) => s.logout);
  const theme = useTheme((s) => s.theme);
  const toggleTheme = useTheme((s) => s.toggle);
  const navigate = useNavigate();

  return (
    <aside className="hidden md:flex w-60 shrink-0 bg-surface border-r border-border flex-col px-3.5 pt-5 pb-4">
      <div className="flex items-center gap-2.5 px-1.5 pb-5">
        <div className="w-[34px] h-[34px] rounded-[10px] bg-primary flex items-center justify-center text-white">
          <Stethoscope size={19} />
        </div>
        <div className="flex flex-col leading-tight min-w-0">
          <span className="text-[13.5px] font-bold text-ink truncate">{settings.clinic_name}</span>
          <span className="text-[11px] text-ink-3 truncate">Dr. {settings.doctor_name}</span>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5">
        <NavItem to="/app" icon={<Calendar size={18} />} label="Dashboard" badge={todayCount} />
        <NavItem to="/app/patients" icon={<Users size={18} />} label="Patients" />
        <NavItem to="/app/settings" icon={<SettingsIcon size={18} />} label="Settings" />
      </nav>

      <div className="flex-1" />

      <SyncRow />

      <button
        onClick={toggleTheme}
        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[13.5px] text-ink-2 font-medium transition-colors"
        style={{ background: 'transparent' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--c-hover-soft)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
        }}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <span className="text-ink-3 inline-flex">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </span>
        <span className="flex-1 text-left">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
      </button>

      <button
        onClick={() => {
          logout();
          navigate('/app/login');
        }}
        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-[13.5px] text-ink-2 font-medium transition-colors"
        style={{ background: 'transparent' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'var(--c-hover-soft)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
        }}
      >
        <span className="text-ink-3 inline-flex">
          <LogOut size={18} />
        </span>
        <span className="flex-1 text-left">Log out</span>
      </button>
    </aside>
  );
}
