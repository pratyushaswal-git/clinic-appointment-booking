import { useEffect, useMemo, useState } from 'react';
import { X, Phone, Check, Calendar as CalIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Avatar } from '@/components/ui/Avatar';
import { useUI } from '@/store/ui';
import { useAppointment, usePatient, usePatients, useSettings } from '@/hooks/useData';
import { fmt12, fmtDate, fmtPhone, getDateRange, parseISO, todayISO } from '@/utils/dateUtils';
import { DAY_SHORT, GENDERS, MONTH_SHORT } from '@/constants';
import { blocksForDate, generateSlots, isPastSlot, takenSlotsForDate } from '@/utils/slotUtils';
import { useAppointments } from '@/hooks/useData';
import { createPatient } from '@/db/patients';
import { createAppointment, updateAppointment } from '@/db/appointments';
import type { Gender, Patient } from '@/types';

export function BookingDrawer() {
  const prefill = useUI((s) => s.bookingPrefill);
  const close = useUI((s) => s.closeBooking);
  const settings = useSettings();
  const patients = usePatients();
  const appts = useAppointments();
  const today = todayISO();
  const dateRange = useMemo(() => getDateRange(60), []);

  const rescheduleApptId = prefill?.rescheduleApptId ?? null;
  const editingAppt = useAppointment(rescheduleApptId);
  const lockedPatient = usePatient(editingAppt?.patient_id ?? null);
  const isReschedule = !!rescheduleApptId;

  const [phone, setPhone] = useState('');
  const [match, setMatch] = useState<Patient | null>(null);
  const [searching, setSearching] = useState(false);
  const [newPatient, setNewPatient] = useState<{ name: string; age: string; gender: Gender }>({
    name: '',
    age: '',
    gender: 'female',
  });
  const [date, setDate] = useState(prefill?.date ?? today);
  const [slot, setSlot] = useState(prefill?.slot ?? '');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [initFromAppt, setInitFromAppt] = useState(false);

  useEffect(() => {
    if (isReschedule && editingAppt && !initFromAppt) {
      const apptInPast = editingAppt.date < today;
      setDate(apptInPast ? today : editingAppt.date);
      setSlot(apptInPast ? '' : editingAppt.time_slot);
      setReason(editingAppt.reason ?? '');
      setInitFromAppt(true);
    }
  }, [isReschedule, editingAppt, initFromAppt, today]);

  useEffect(() => {
    if (isReschedule) return;
    if (!phone || phone.length < 3) {
      setMatch(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      const found = patients.find((p) => p.phone.startsWith(phone));
      setMatch(found ?? null);
      setSearching(false);
    }, 300);
    return () => clearTimeout(t);
  }, [phone, patients, isReschedule]);

  const blocks = blocksForDate(date, settings);
  const allSlots = generateSlots(blocks, settings.slot_duration);
  const taken = takenSlotsForDate(date, appts);

  const isExisting = !!match;
  const canSubmit = isReschedule
    ? !!slot && !!date && !!editingAppt
    : !!slot && !!date && (isExisting ? !!phone : phone.length === 10 && newPatient.name.trim().length > 0);

  async function submit() {
    if (!canSubmit || saving) return;
    setSaving(true);
    try {
      if (isReschedule && editingAppt) {
        await updateAppointment(editingAppt.id, {
          date,
          time_slot: slot,
          reason: reason.trim(),
        });
      } else {
        let patientId: string;
        if (isExisting && match) {
          patientId = match.id;
        } else {
          const created = await createPatient({
            name: newPatient.name.trim(),
            phone,
            age: newPatient.age ? Number(newPatient.age) : null,
            gender: newPatient.gender,
            blood_group: '',
            address: '',
            notes: '',
          });
          patientId = created.id;
        }
        await createAppointment({
          patient_id: patientId,
          date,
          time_slot: slot,
          duration_mins: settings.slot_duration,
          status: 'scheduled',
          payment_status: 'unpaid',
          reason: reason.trim(),
          visit_notes: '',
        });
      }
      close();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div
        onClick={close}
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(2px)' }}
      />
      <div
        className="fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-surface shadow-2xl flex flex-col z-50 animate-slide-right"
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3.5 border-b border-border">
          <div className="min-w-0">
            <div className="text-base font-bold text-ink flex items-center gap-2">
              {isReschedule && <CalIcon size={16} className="text-primary" />}
              {isReschedule ? 'Reschedule appointment' : 'New appointment'}
            </div>
            <div className="text-xs text-ink-3 mt-0.5">
              {isReschedule
                ? 'Pick a new date and time'
                : 'Search by phone — patient will be created if new'}
            </div>
          </div>
          <button
            onClick={close}
            className="p-1.5 rounded-md text-ink-2 hover:bg-bg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-6">
          {isReschedule ? (
            lockedPatient && (
              <div className="flex items-center gap-3 px-3.5 py-3 rounded-[10px] bg-primary-tint border border-primary-light">
                <Avatar name={lockedPatient.name} size={36} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-bold text-ink">{lockedPatient.name}</div>
                  <div className="text-[11.5px] text-ink-2 font-mono">
                    {fmtPhone(lockedPatient.phone)} · {lockedPatient.age ?? '—'}y · {lockedPatient.gender}
                  </div>
                </div>
                {editingAppt && (
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-primary-dark uppercase tracking-wide">
                      Was
                    </div>
                    <div className="text-[11.5px] font-mono text-primary-dark">
                      {fmtDate(editingAppt.date)} · {fmt12(editingAppt.time_slot)}
                    </div>
                  </div>
                )}
              </div>
            )
          ) : (
            <Field label="Patient phone" required hint="10-digit Indian mobile">
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="98XXXXXXXX"
                autoFocus
                mono
                prefix={<Phone size={15} />}
                suffix={searching ? <span>Searching…</span> : null}
              />
            </Field>
          )}

          {!isReschedule && phone.length >= 3 && !searching && (
            <div className="mt-3">
              {match ? (
                <div className="flex items-center gap-3 px-3.5 py-3 rounded-[10px] bg-primary-tint border border-primary-light">
                  <Avatar name={match.name} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-bold text-ink">{match.name}</div>
                    <div className="text-[11.5px] text-ink-2 font-mono">
                      {fmtPhone(match.phone)} · {match.age ?? '—'}y · {match.gender}
                    </div>
                  </div>
                  <span className="text-[10.5px] font-bold text-primary-dark bg-white px-2 py-0.5 rounded-full">
                    EXISTING
                  </span>
                </div>
              ) : phone.length === 10 ? (
                <div className="px-3.5 py-3 rounded-[10px] bg-[#FFFBEB] border border-[#FDE68A]">
                  <div className="text-[12.5px] font-bold text-[#92400E] mb-2">
                    No patient found · add new
                  </div>
                  <div className="grid gap-2" style={{ gridTemplateColumns: '1fr 80px 1fr' }}>
                    <Field label="Name" required>
                      <Input
                        value={newPatient.name}
                        onChange={(e) => setNewPatient((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Full name"
                      />
                    </Field>
                    <Field label="Age">
                      <Input
                        value={newPatient.age}
                        onChange={(e) =>
                          setNewPatient((p) => ({
                            ...p,
                            age: e.target.value.replace(/\D/g, '').slice(0, 3),
                          }))
                        }
                        placeholder="—"
                        mono
                      />
                    </Field>
                    <Field label="Gender">
                      <Select
                        value={newPatient.gender}
                        onChange={(e) =>
                          setNewPatient((p) => ({ ...p, gender: e.target.value as Gender }))
                        }
                        options={[...GENDERS]}
                      />
                    </Field>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-ink-3 px-1 py-2">
                  Keep typing — searching as you go.
                </div>
              )}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3.5">
            <Field label="Date" hint="Scroll to pick a date — up to 60 days ahead">
              <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1" style={{ scrollbarWidth: 'thin' }}>
                {dateRange.map((iso, i) => {
                  const d = parseISO(iso);
                  const active = iso === date;
                  const tdy = iso === today;
                  const showMonth = i === 0 || parseISO(dateRange[i - 1]).getMonth() !== d.getMonth();
                  return (
                    <button
                      key={iso}
                      onClick={() => setDate(iso)}
                      className="shrink-0 w-[52px] py-1.5 rounded-lg flex flex-col items-center gap-px relative"
                      style={{
                        border: `1px solid ${active ? 'var(--c-primary)' : 'var(--c-border)'}`,
                        background: active ? 'var(--c-primary)' : 'var(--c-surface)',
                        color: active ? '#fff' : 'var(--c-text-2)',
                        cursor: 'pointer',
                      }}
                    >
                      <span className="text-[9.5px] font-semibold opacity-85">{DAY_SHORT[d.getDay()]}</span>
                      <span className="font-mono text-[13px] font-semibold">
                        {String(d.getDate()).padStart(2, '0')}
                      </span>
                      {tdy ? (
                        <span
                          className="text-[8.5px] font-bold -mt-0.5"
                          style={{ color: active ? '#fff' : 'var(--c-primary)' }}
                        >
                          today
                        </span>
                      ) : showMonth ? (
                        <span
                          className="text-[8.5px] font-bold -mt-0.5 opacity-75"
                          style={{ color: active ? '#fff' : 'var(--c-text-3)' }}
                        >
                          {MONTH_SHORT[d.getMonth()]}
                        </span>
                      ) : (
                        <span className="text-[8.5px] -mt-0.5">&nbsp;</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field
              label="Time slot"
              required
              hint={
                blocks.length
                  ? `${settings.slot_duration}-min slots · ${blocks.length} session${blocks.length > 1 ? 's' : ''}`
                  : 'Closed this day'
              }
            >
              <div className="grid grid-cols-4 gap-1.5">
                {allSlots.map((s) => {
                  const isOwnSlot =
                    isReschedule &&
                    editingAppt &&
                    editingAppt.date === date &&
                    editingAppt.time_slot === s;
                  const isTaken = taken.has(s) && s !== prefill?.slot && !isOwnSlot;
                  const isPast = isPastSlot(date, s);
                  const disabled = isTaken || isPast;
                  const active = s === slot;
                  return (
                    <button
                      key={s}
                      onClick={() => !disabled && setSlot(s)}
                      disabled={disabled}
                      title={isPast ? 'Past time' : isTaken ? 'Already booked' : ''}
                      className="py-1.5 px-1 font-mono text-xs tabular-nums rounded-lg font-semibold"
                      style={{
                        border: `1px solid ${active ? 'var(--c-primary)' : 'var(--c-border)'}`,
                        background: active
                          ? 'var(--c-primary)'
                          : disabled
                          ? 'var(--c-bg)'
                          : 'var(--c-surface)',
                        color: disabled ? 'var(--c-text-3)' : active ? '#fff' : 'var(--c-text)',
                        textDecoration: isTaken ? 'line-through' : 'none',
                        opacity: isPast && !isTaken ? 0.55 : 1,
                        cursor: disabled ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {fmt12(s)}
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label="Reason for visit" hint="Optional — chief complaint or note">
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. follow-up, fever, BP review"
              />
            </Field>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-bg">
          <div className="text-[11.5px] text-ink-3">
            {date && slot ? (
              <>
                {fmtDate(date)} · <b className="text-ink">{fmt12(slot)}</b>
              </>
            ) : (
              'Pick a date & time'
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!canSubmit || saving} icon={<Check size={15} />} onClick={submit}>
              {isReschedule ? 'Save new slot' : 'Book appointment'}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
