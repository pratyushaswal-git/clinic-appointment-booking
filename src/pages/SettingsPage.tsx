import { useState } from 'react';
import { Clock, Stethoscope, User, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { Topbar } from '@/components/shared/Topbar';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { useSettings } from '@/hooks/useData';
import { saveSettings } from '@/db/settings';
import { DAY_FULL, SLOT_DURATIONS } from '@/constants';
import { fmt12 } from '@/utils/dateUtils';
import type { Settings, WorkingHourBlock } from '@/types';

type TabId = 'schedule' | 'clinic' | 'account' | 'sync';

const TABS = [
  { id: 'schedule' as const, label: 'Working hours', icon: <Clock size={16} /> },
  { id: 'clinic' as const, label: 'Clinic info', icon: <Stethoscope size={16} /> },
  { id: 'account' as const, label: 'Account', icon: <User size={16} /> },
  { id: 'sync' as const, label: 'Sync & data', icon: <RefreshCw size={16} /> },
];

export function SettingsPage() {
  const [tab, setTab] = useState<TabId>('schedule');

  return (
    <div className="flex flex-col h-full min-h-0">
      <Topbar title="Settings" subtitle="Clinic details, working hours and slot configuration" />
      <div className="flex-1 overflow-y-auto p-4 bg-bg">
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4">
          <div className="flex md:flex-col gap-0.5 overflow-x-auto md:overflow-visible">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={clsx(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] text-left transition-colors whitespace-nowrap',
                  tab === t.id
                    ? 'bg-surface text-ink border border-border font-semibold'
                    : 'bg-transparent text-ink-2 border border-transparent font-medium'
                )}
              >
                <span className={tab === t.id ? 'text-primary' : 'text-ink-3'}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
          <div>
            {tab === 'schedule' && <ScheduleSettings />}
            {tab === 'clinic' && <ClinicSettings />}
            {tab === 'account' && <AccountSettings />}
            {tab === 'sync' && <SyncSettings />}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden mb-4">
      <div className="px-5 pt-4 pb-3 border-b border-border">
        <div className="text-[14.5px] font-bold text-ink">{title}</div>
        {subtitle && <div className="text-xs text-ink-3 mt-0.5">{subtitle}</div>}
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function ScheduleSettings() {
  const settings = useSettings();
  return (
    <div>
      <Card title="Slot duration" subtitle="How long each appointment block is by default">
        <div className="flex gap-2 flex-wrap">
          {SLOT_DURATIONS.map((d) => {
            const active = settings.slot_duration === d;
            return (
              <button
                key={d}
                onClick={() => void saveSettings({ slot_duration: d })}
                className="px-4 py-2.5 rounded-[10px] font-semibold flex flex-col items-center gap-0.5 min-w-[80px]"
                style={{
                  border: `1px solid ${active ? 'var(--c-primary)' : 'var(--c-border)'}`,
                  background: active ? 'var(--c-primary-tint)' : 'var(--c-surface)',
                  color: active ? 'var(--c-primary-dark)' : 'var(--c-text)',
                  cursor: 'pointer',
                }}
              >
                <span className="font-mono text-[18px] font-bold leading-none">{d}</span>
                <span className="text-[11px] opacity-75">minutes</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card
        title="Working hours"
        subtitle="Two sessions per day are common in Indian clinics. Toggle days closed if needed."
      >
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => {
            const day = settings.working_hours.find((w) => w.day === wd);
            const closed = !day || day.blocks.length === 0;
            return (
              <div
                key={wd}
                className="grid items-center gap-3 px-3 py-2.5 border border-border rounded-[10px]"
                style={{
                  gridTemplateColumns: '110px 1fr 1fr 90px',
                  background: closed ? 'var(--c-bg)' : 'var(--c-surface)',
                }}
              >
                <div
                  className={clsx(
                    'text-[13px] font-semibold',
                    closed ? 'text-ink-3' : 'text-ink'
                  )}
                >
                  {DAY_FULL[wd]}
                </div>
                {!closed && day ? (
                  <>
                    <SessionRange label="Morning" range={day.blocks[0]} />
                    <SessionRange label="Evening" range={day.blocks[1]} />
                  </>
                ) : (
                  <div className="col-span-2 text-xs text-ink-3 italic">Closed</div>
                )}
                <div className="flex justify-end">
                  <Toggle
                    on={!closed}
                    onChange={(v) => void toggleDayOpen(settings, wd, v)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

async function toggleDayOpen(settings: Settings, day: number, open: boolean) {
  const working_hours = settings.working_hours.map((w) =>
    w.day === day
      ? {
          ...w,
          blocks: open
            ? [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }]
            : [],
        }
      : w
  );
  await saveSettings({ working_hours });
}

function SessionRange({ label, range }: { label: string; range?: WorkingHourBlock }) {
  if (!range) return <div />;
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10.5px] text-ink-3 uppercase tracking-wide font-bold w-[50px]">
        {label}
      </span>
      <div className="flex items-center gap-2 px-2.5 py-1 border border-border rounded-md bg-surface flex-1">
        <span className="font-mono text-[12.5px] text-ink font-semibold">{fmt12(range.start)}</span>
        <span className="text-ink-3 text-[11px]">→</span>
        <span className="font-mono text-[12.5px] text-ink font-semibold">{fmt12(range.end)}</span>
      </div>
    </div>
  );
}

function ClinicSettings() {
  const settings = useSettings();
  return (
    <div>
      <Card title="Clinic identity" subtitle="Shown in the app header and on printed invoices">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Clinic name">
            <Input
              value={settings.clinic_name}
              onChange={(e) => void saveSettings({ clinic_name: e.target.value })}
            />
          </Field>
          <Field label="Doctor name">
            <Input
              value={settings.doctor_name}
              onChange={(e) => void saveSettings({ doctor_name: e.target.value })}
            />
          </Field>
        </div>
      </Card>

      <Card title="Localization">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Date format">
            <Select
              value="dmy"
              onChange={() => {}}
              options={[
                { value: 'dmy', label: 'DD/MM/YYYY (Indian)' },
                { value: 'mdy', label: 'MM/DD/YYYY' },
              ]}
            />
          </Field>
          <Field label="Currency">
            <Select
              value="inr"
              onChange={() => {}}
              options={[{ value: 'inr', label: '₹  Indian Rupee' }]}
            />
          </Field>
          <Field label="Timezone">
            <Select
              value="ist"
              onChange={() => {}}
              options={[{ value: 'ist', label: 'IST (UTC+5:30)' }]}
            />
          </Field>
        </div>
      </Card>
    </div>
  );
}

function AccountSettings() {
  return (
    <Card title="Admin account" subtitle="One account shared by doctor & receptionist">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Username">
          <Input value="admin" onChange={() => {}} disabled />
        </Field>
        <Field label="Password" hint="Change before deploying to production">
          <Input value="••••••••" onChange={() => {}} type="password" disabled />
        </Field>
      </div>
    </Card>
  );
}

function SyncSettings() {
  return (
    <Card title="Sync status">
      <div className="flex flex-col gap-3">
        <SyncRow label="Last full sync" value="—" />
        <SyncRow label="Pending changes" value="0 records" />
        <SyncRow label="Network" value="Local-only (Phase 1)" />
        <SyncRow label="Local storage" value="IndexedDB" />
      </div>
    </Card>
  );
}

function SyncRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-3.5 py-2.5 bg-bg rounded-lg">
      <span className="text-[13px] text-ink-2">{label}</span>
      <span className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-success" />
        <span className="font-mono text-[12.5px] font-semibold text-ink">{value}</span>
      </span>
    </div>
  );
}
