import { useEffect, useState } from 'react';
import { Clock, Stethoscope, User, RefreshCw, Plus, Trash2, Coffee, Sun, Moon } from 'lucide-react';
import { clsx } from 'clsx';
import { Topbar } from '@/components/shared/Topbar';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { Button } from '@/components/ui/Button';
import { useSettings } from '@/hooks/useData';
import { useTheme } from '@/store/theme';
import { saveSettings } from '@/db/settings';
import { uid } from '@/db';
import { toast } from '@/store/toast';
import { DAY_FULL, SLOT_DURATIONS } from '@/constants';
import { fmt12, fmtDate, todayISO } from '@/utils/dateUtils';
import type { BreakTime, Settings, WorkingHourBlock } from '@/types';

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
        subtitle="Two sessions per day are common in Indian clinics. Click a time to edit, or toggle a day closed."
      >
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5, 6, 0].map((wd) => {
            const day = settings.working_hours.find((w) => w.day === wd);
            const blocks = day?.blocks ?? [];
            const closed = blocks.length === 0;
            return (
              <div
                key={wd}
                className="px-3 py-2.5 border border-border rounded-[10px]"
                style={{
                  background: closed ? 'var(--c-bg)' : 'var(--c-surface)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={clsx(
                      'text-[13px] font-semibold',
                      closed ? 'text-ink-3' : 'text-ink'
                    )}
                  >
                    {DAY_FULL[wd]}
                    {closed && (
                      <span className="ml-2 text-xs font-normal italic text-ink-3">Closed</span>
                    )}
                  </div>
                  <Toggle
                    on={!closed}
                    onChange={(v) => void toggleDayOpen(settings, wd, v)}
                  />
                </div>
                {!closed && (
                  <div className="mt-2 grid gap-2 grid-cols-1 lg:grid-cols-2">
                    <SessionEditor
                      label="Morning"
                      block={blocks[0]}
                      onChange={(patch) =>
                        void updateBlock(settings, wd, 0, patch)
                      }
                      onRemove={
                        blocks.length === 1
                          ? () => void toggleDayOpen(settings, wd, false)
                          : () => void removeBlock(settings, wd, 0)
                      }
                    />
                    {blocks[1] ? (
                      <SessionEditor
                        label="Evening"
                        block={blocks[1]}
                        onChange={(patch) =>
                          void updateBlock(settings, wd, 1, patch)
                        }
                        onRemove={() => void removeBlock(settings, wd, 1)}
                      />
                    ) : (
                      <button
                        onClick={() => void addBlock(settings, wd)}
                        className="flex items-center justify-center gap-1.5 h-9 border border-dashed border-border rounded-md text-[12.5px] text-ink-2 hover:border-primary hover:text-primary-dark hover:bg-primary-tint transition-colors cursor-pointer"
                      >
                        <Plus size={13} />
                        Add evening session
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <BreakTimesCard settings={settings} />
    </div>
  );
}

function BreakTimesCard({ settings }: { settings: Settings }) {
  const [adding, setAdding] = useState(false);
  const breaks = settings.break_times ?? [];

  async function remove(id: string) {
    await saveSettings({ break_times: breaks.filter((b) => b.id !== id) });
  }

  async function add(b: BreakTime) {
    await saveSettings({ break_times: [...breaks, b] });
    setAdding(false);
  }

  return (
    <Card
      title="Breaks & blocked time"
      subtitle="Recurring lunch breaks or one-time blocked slots (e.g. holiday, off-site visit)"
    >
      {breaks.length === 0 && !adding && (
        <div className="px-4 py-6 text-center text-ink-3 text-[13px] border border-dashed border-border rounded-[10px] mb-2">
          No breaks configured. Add a daily lunch break or block a specific date.
        </div>
      )}

      {breaks.length > 0 && (
        <div className="flex flex-col gap-2 mb-3">
          {breaks.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-3 px-3.5 py-2.5 border border-border rounded-[10px] bg-surface"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'var(--c-primary-tint)', color: 'var(--c-primary-dark)' }}
              >
                <Coffee size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-ink truncate">
                  {b.label || (b.recurring ? 'Daily break' : 'One-time block')}
                </div>
                <div className="text-[11.5px] text-ink-3 font-mono">
                  {b.recurring && b.date == null ? 'Every day' : b.date ? fmtDate(b.date) : '—'}
                  {' · '}
                  {fmt12(b.start)} → {fmt12(b.end)}
                </div>
              </div>
              <button
                onClick={() => void remove(b.id)}
                className="p-1.5 rounded-md text-ink-3 hover:bg-bg hover:text-danger cursor-pointer"
                title="Remove"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {adding ? (
        <BreakForm onCancel={() => setAdding(false)} onSave={add} />
      ) : (
        <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={() => setAdding(true)}>
          Add break / blocked time
        </Button>
      )}
    </Card>
  );
}

function BreakForm({ onCancel, onSave }: { onCancel: () => void; onSave: (b: BreakTime) => void }) {
  const [kind, setKind] = useState<'recurring' | 'onetime'>('recurring');
  const [date, setDate] = useState(todayISO());
  const [start, setStart] = useState('13:00');
  const [end, setEnd] = useState('14:00');
  const [label, setLabel] = useState('');

  const valid = start < end && (kind === 'recurring' || !!date);

  function save() {
    if (!valid) return;
    onSave({
      id: uid('b_'),
      date: kind === 'recurring' ? null : date,
      start,
      end,
      recurring: kind === 'recurring',
      label: label.trim() || undefined,
    });
  }

  return (
    <div className="border border-border rounded-[10px] p-3.5 bg-bg flex flex-col gap-3">
      <div className="flex gap-1.5">
        <KindButton active={kind === 'recurring'} onClick={() => setKind('recurring')}>
          Recurring (every day)
        </KindButton>
        <KindButton active={kind === 'onetime'} onClick={() => setKind('onetime')}>
          One-time (specific date)
        </KindButton>
      </div>

      <div
        className={clsx(
          'grid gap-2.5 grid-cols-1 sm:grid-cols-2',
          kind === 'onetime' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
        )}
      >
        {kind === 'onetime' && (
          <Field label="Date">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        )}
        <Field label="From">
          <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} mono />
        </Field>
        <Field label="To">
          <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} mono />
        </Field>
        <Field label="Label" hint="Optional">
          <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Lunch break" />
        </Field>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" disabled={!valid} onClick={save}>
          Add break
        </Button>
      </div>
    </div>
  );
}

function KindButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 py-2 px-3 rounded-lg text-[12.5px] font-semibold"
      style={{
        border: `1px solid ${active ? 'var(--c-primary)' : 'var(--c-border)'}`,
        background: active ? 'var(--c-primary-tint)' : 'var(--c-surface)',
        color: active ? 'var(--c-primary-dark)' : 'var(--c-text-2)',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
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

async function updateBlock(
  settings: Settings,
  day: number,
  idx: number,
  patch: Partial<WorkingHourBlock>
) {
  const working_hours = settings.working_hours.map((w) => {
    if (w.day !== day) return w;
    const blocks = w.blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b));
    return { ...w, blocks };
  });
  await saveSettings({ working_hours });
}

async function removeBlock(settings: Settings, day: number, idx: number) {
  const working_hours = settings.working_hours.map((w) =>
    w.day === day ? { ...w, blocks: w.blocks.filter((_, i) => i !== idx) } : w
  );
  await saveSettings({ working_hours });
}

async function addBlock(settings: Settings, day: number) {
  const working_hours = settings.working_hours.map((w) => {
    if (w.day !== day) return w;
    const next: WorkingHourBlock =
      w.blocks.length === 0
        ? { start: '09:00', end: '13:00' }
        : { start: '17:00', end: '20:00' };
    return { ...w, blocks: [...w.blocks, next] };
  });
  await saveSettings({ working_hours });
}

function SessionEditor({
  label,
  block,
  onChange,
  onRemove,
}: {
  label: string;
  block: WorkingHourBlock;
  onChange: (patch: Partial<WorkingHourBlock>) => void;
  onRemove: () => void;
}) {
  const invalid = block.start >= block.end;
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10.5px] text-ink-3 uppercase tracking-wide font-bold w-[50px] shrink-0">
        {label}
      </span>
      <div
        className="flex items-center gap-1.5 px-1.5 py-1 border rounded-md bg-surface flex-1"
        style={{ borderColor: invalid ? 'var(--c-danger)' : 'var(--c-border)' }}
      >
        <input
          type="time"
          value={block.start}
          onChange={(e) => onChange({ start: e.target.value })}
          className="font-mono text-[12.5px] text-ink font-semibold bg-transparent outline-none border-none px-1 min-w-0 flex-1 max-w-[90px] cursor-pointer"
        />
        <span className="text-ink-3 text-[11px]">→</span>
        <input
          type="time"
          value={block.end}
          onChange={(e) => onChange({ end: e.target.value })}
          className="font-mono text-[12.5px] text-ink font-semibold bg-transparent outline-none border-none px-1 min-w-0 flex-1 max-w-[90px] cursor-pointer"
        />
      </div>
      <button
        onClick={onRemove}
        className="p-1.5 rounded-md text-ink-3 hover:text-danger hover:bg-bg cursor-pointer shrink-0"
        title="Remove session"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function ClinicIdentityCard({ settings }: { settings: Settings }) {
  const [clinicName, setClinicName] = useState(settings.clinic_name);
  const [doctorName, setDoctorName] = useState(settings.doctor_name);
  const [saving, setSaving] = useState(false);

  // Keep local state in sync if the underlying record changes from another tab / device
  useEffect(() => {
    setClinicName(settings.clinic_name);
    setDoctorName(settings.doctor_name);
  }, [settings.clinic_name, settings.doctor_name]);

  const dirty =
    clinicName.trim() !== settings.clinic_name ||
    doctorName.trim() !== settings.doctor_name;
  const valid = clinicName.trim().length > 0 && doctorName.trim().length > 0;

  async function save() {
    if (!dirty || !valid || saving) return;
    setSaving(true);
    try {
      await saveSettings({
        clinic_name: clinicName.trim(),
        doctor_name: doctorName.trim(),
      });
      toast({ variant: 'success', title: 'Clinic details saved' });
    } catch (err) {
      console.error(err);
      toast({
        variant: 'error',
        title: 'Could not save',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setClinicName(settings.clinic_name);
    setDoctorName(settings.doctor_name);
  }

  return (
    <Card title="Clinic identity" subtitle="Shown in the app header and on printed invoices">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Clinic name" required>
          <Input
            value={clinicName}
            onChange={(e) => setClinicName(e.target.value)}
            placeholder="e.g. Sahyog Clinic"
          />
        </Field>
        <Field label="Doctor name" required>
          <Input
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="e.g. A. Mehta"
          />
        </Field>
      </div>
      <div className="flex items-center justify-end gap-2 mt-4">
        {dirty && (
          <span className="text-[11.5px] text-ink-3 mr-auto italic">Unsaved changes</span>
        )}
        <Button variant="ghost" size="sm" onClick={reset} disabled={!dirty || saving}>
          Reset
        </Button>
        <Button variant="primary" size="sm" onClick={save} disabled={!dirty || !valid || saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </Card>
  );
}

function ClinicSettings() {
  const settings = useSettings();
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  return (
    <div>
      <Card title="Appearance" subtitle="Light or dark mode — your choice is remembered on this device">
        <div className="flex gap-2">
          <button
            onClick={() => setTheme('light')}
            className="flex-1 flex items-center gap-2.5 px-3.5 py-3 rounded-[10px] font-semibold"
            style={{
              border: `1px solid ${theme === 'light' ? 'var(--c-primary)' : 'var(--c-border)'}`,
              background: theme === 'light' ? 'var(--c-primary-tint)' : 'var(--c-surface)',
              color: theme === 'light' ? 'var(--c-primary-dark)' : 'var(--c-text-2)',
              cursor: 'pointer',
            }}
          >
            <Sun size={16} />
            <span className="text-[13px]">Light mode</span>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className="flex-1 flex items-center gap-2.5 px-3.5 py-3 rounded-[10px] font-semibold"
            style={{
              border: `1px solid ${theme === 'dark' ? 'var(--c-primary)' : 'var(--c-border)'}`,
              background: theme === 'dark' ? 'var(--c-primary-tint)' : 'var(--c-surface)',
              color: theme === 'dark' ? 'var(--c-primary-dark)' : 'var(--c-text-2)',
              cursor: 'pointer',
            }}
          >
            <Moon size={16} />
            <span className="text-[13px]">Dark mode</span>
          </button>
        </div>
      </Card>

      <ClinicIdentityCard settings={settings} />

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
