import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Wallet, Calendar, Ban, RotateCcw, Pencil, Check } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Toggle } from '@/components/ui/Toggle';
import { useAppointment, usePatient } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { fmt12, fmtDate, fmtPhone } from '@/utils/dateUtils';
import { STATUS_META } from '@/constants';
import { cancelAppointment, updateAppointment } from '@/db/appointments';
import { toast } from '@/store/toast';
import type { AppointmentStatus } from '@/types';

interface Props {
  apptId: string;
}

const FLOW: AppointmentStatus[] = ['scheduled', 'arrived', 'in_consultation', 'completed'];

export function AppointmentDetail({ apptId }: Props) {
  const appt = useAppointment(apptId);
  const patient = usePatient(appt?.patient_id ?? null);
  const close = useUI((s) => s.closeAppt);
  const openBooking = useUI((s) => s.openBooking);
  const openConfirm = useUI((s) => s.openConfirm);
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [editingReason, setEditingReason] = useState(false);
  const [reasonDraft, setReasonDraft] = useState('');

  useEffect(() => {
    setNotes(appt?.visit_notes ?? '');
  }, [apptId, appt?.visit_notes]);

  if (!appt || !patient) return null;

  const currentIdx = FLOW.indexOf(appt.status);
  const isClosed = appt.status === 'cancelled' || appt.status === 'no_show';

  function update(patch: Parameters<typeof updateAppointment>[1]) {
    void updateAppointment(apptId, patch);
  }

  function restore() {
    void updateAppointment(apptId, { status: 'scheduled', cancellation_reason: '' });
    toast({ variant: 'success', title: 'Appointment restored', description: `${patient!.name} · ${fmtDate(appt!.date)} · ${fmt12(appt!.time_slot)}` });
  }

  function beginEditReason() {
    setReasonDraft(appt?.cancellation_reason ?? '');
    setEditingReason(true);
  }

  async function saveReason() {
    await updateAppointment(apptId, { cancellation_reason: reasonDraft.trim() });
    setEditingReason(false);
    toast({ variant: 'success', title: 'Reason updated' });
  }

  function cancelEditReason() {
    setEditingReason(false);
    setReasonDraft('');
  }

  return (
    <>
      <div
        onClick={close}
        className="fixed inset-0 z-40"
        style={{ background: 'var(--c-scrim)', backdropFilter: 'blur(2px)' }}
      />
      <div className="fixed top-0 right-0 bottom-0 w-full sm:w-[480px] bg-surface shadow-2xl flex flex-col z-50 animate-slide-right">
        <div className="flex items-center justify-between px-5 pt-4 pb-3.5 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={patient.name} size={40} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <div className="text-[15px] font-bold text-ink truncate">{patient.name}</div>
                {patient.is_deleted && (
                  <span
                    className="shrink-0 text-[9.5px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
                    style={{
                      background: 'var(--c-danger-light)',
                      color: 'var(--c-danger)',
                    }}
                    title="This patient has been removed from the active list"
                  >
                    Deleted
                  </span>
                )}
              </div>
              <div className="text-[11.5px] text-ink-2 font-mono">
                {fmtPhone(patient.phone)} · {patient.age ?? '—'}y · {patient.gender}
              </div>
            </div>
          </div>
          <button onClick={close} className="p-1.5 rounded-md text-ink-2 hover:bg-bg cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-5">
          <div className="flex gap-4 px-3.5 py-3 bg-bg rounded-[10px] mb-4 flex-wrap">
            <Detail label="Date" value={fmtDate(appt.date)} />
            <Detail label="Time" value={fmt12(appt.time_slot)} mono />
            <Detail label="Duration" value={`${appt.duration_mins} min`} />
            <Detail label="Reason" value={appt.reason || '—'} stretch />
          </div>

          <div className="mb-4">
            <div className="text-xs font-semibold text-ink-2 mb-2">STATUS</div>
            {isClosed ? (
              <div
                className="px-3.5 py-3 rounded-[10px] flex items-start gap-3"
                style={{
                  background: STATUS_META[appt.status].bg,
                  border: `1px solid ${STATUS_META[appt.status].color}33`,
                }}
              >
                <Ban size={16} className="mt-0.5 shrink-0" style={{ color: STATUS_META[appt.status].color }} />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold" style={{ color: STATUS_META[appt.status].color }}>
                    {appt.status === 'cancelled' ? 'Appointment cancelled' : 'Marked as no-show'}
                  </div>
                  {appt.status === 'cancelled' && (
                    <div className="text-[12px] mt-1 leading-relaxed">
                      {editingReason ? (
                        <div className="flex flex-col gap-1.5 mt-1">
                          <textarea
                            value={reasonDraft}
                            onChange={(e) => setReasonDraft(e.target.value)}
                            placeholder="Reason for cancellation"
                            autoFocus
                            className="w-full min-h-[48px] px-2.5 py-1.5 border border-border rounded-md text-[12.5px] text-ink resize-y outline-none bg-surface focus:border-primary"
                            style={{ fontFamily: 'inherit' }}
                          />
                          <div className="flex justify-end gap-1.5">
                            <Button variant="ghost" size="sm" onClick={cancelEditReason}>
                              Cancel
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Check size={12} />}
                              onClick={saveReason}
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-1.5 group">
                          <div className="flex-1 min-w-0 text-ink-2">
                            {appt.cancellation_reason ? (
                              <>
                                <span className="text-ink-3">Reason: </span>
                                <span className="text-ink">{appt.cancellation_reason}</span>
                              </>
                            ) : (
                              <span className="text-ink-3 italic">No reason recorded</span>
                            )}
                          </div>
                          <button
                            onClick={beginEditReason}
                            className="p-1 -m-1 rounded text-ink-3 hover:text-primary-dark cursor-pointer opacity-60 hover:opacity-100"
                            title="Edit reason"
                          >
                            <Pencil size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <Button variant="secondary" size="sm" icon={<RotateCcw size={13} />} onClick={restore}>
                  Restore
                </Button>
              </div>
            ) : (
              <div className="flex gap-1">
                {FLOW.map((s, i) => {
                  const meta = STATUS_META[s];
                  const isCurrent = i === currentIdx;
                  const isPast = i < currentIdx;
                  return (
                    <button
                      key={s}
                      onClick={() => update({ status: s })}
                      className="flex-1 py-2 px-1 rounded-lg text-[11.5px] font-semibold transition-all"
                      style={{
                        background: isCurrent ? meta.bg : isPast ? 'var(--c-bg)' : 'var(--c-surface)',
                        color: isCurrent ? meta.color : isPast ? 'var(--c-text-2)' : 'var(--c-text-3)',
                        borderTop: `2px solid ${
                          isCurrent ? meta.color : isPast ? 'var(--c-border-strong)' : 'var(--c-border)'
                        }`,
                      }}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            )}
            {!isClosed && (
            <div className="flex gap-1.5 mt-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() =>
                  openConfirm({
                    title: 'Mark as no-show?',
                    message: `${patient.name} will be marked as a no-show for this appointment.`,
                    confirmLabel: 'Mark no-show',
                    danger: true,
                    onConfirm: () => {
                      update({ status: 'no_show' });
                      toast({
                        variant: 'info',
                        title: 'Marked as no-show',
                        description: `${patient.name} · ${fmtDate(appt.date)} · ${fmt12(appt.time_slot)}`,
                      });
                    },
                  })
                }
              >
                Mark no-show
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  openConfirm({
                    title: 'Cancel this appointment?',
                    message: `Cancelling will remove ${patient.name}'s ${fmtDate(appt.date)} · ${fmt12(appt.time_slot)} slot.`,
                    confirmLabel: 'Cancel appointment',
                    cancelLabel: 'Keep it',
                    danger: true,
                    withReason: true,
                    reasonLabel: 'Reason for cancellation',
                    reasonPlaceholder: 'e.g. patient requested · doctor unavailable',
                    onConfirm: async (reason) => {
                      await cancelAppointment(apptId, reason ?? '');
                      close();
                      toast({
                        variant: 'info',
                        title: 'Appointment cancelled',
                        description: `${patient.name} · ${fmtDate(appt.date)} · ${fmt12(appt.time_slot)}`,
                      });
                    },
                  })
                }
              >
                Cancel
              </Button>
            </div>
            )}
          </div>

          <div className="mb-4">
            <div className="text-xs font-semibold text-ink-2 mb-2">PAYMENT</div>
            <div className="flex items-center gap-3 px-3.5 py-2.5 border border-border rounded-[10px]">
              <Wallet
                size={18}
                style={{ color: appt.payment_status === 'paid' ? 'var(--c-success)' : '#B45309' }}
              />
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-ink">
                  {appt.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                </div>
                <div className="text-[11.5px] text-ink-3">
                  Consultation fee — toggle when collected
                </div>
              </div>
              <Toggle
                on={appt.payment_status === 'paid'}
                onChange={(v) => update({ payment_status: v ? 'paid' : 'unpaid' })}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-ink-2">VISIT NOTES</span>
              <span className="text-[10.5px] text-ink-3">
                Chief complaint · observations · diagnosis
              </span>
            </div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => update({ visit_notes: notes })}
              placeholder="e.g. fever 100°F x 2 days, throat congested. Rx: paracetamol 500mg…"
              className="w-full min-h-[130px] p-3 border border-border rounded-[10px] text-[13.5px] text-ink resize-y outline-none bg-surface"
              style={{ fontFamily: 'inherit' }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-bg">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              close();
              navigate(`/app/patients/${patient.id}`);
            }}
          >
            View patient profile
          </Button>
          {!isClosed && (
            <Button
              variant="secondary"
              size="sm"
              icon={<Calendar size={14} />}
              onClick={() => {
                close();
                openBooking({ rescheduleApptId: appt!.id });
              }}
            >
              Reschedule
            </Button>
          )}
        </div>
      </div>
    </>
  );
}

function Detail({
  label,
  value,
  mono,
  stretch,
}: {
  label: string;
  value: string;
  mono?: boolean;
  stretch?: boolean;
}) {
  return (
    <div className={stretch ? 'flex-1 min-w-0' : 'shrink-0'}>
      <div className="text-[10.5px] font-semibold text-ink-3 uppercase tracking-wide">{label}</div>
      <div
        className="text-[13px] font-semibold text-ink mt-0.5 truncate"
        style={{ fontFamily: mono ? 'JetBrains Mono, ui-monospace, monospace' : 'inherit' }}
      >
        {value}
      </div>
    </div>
  );
}
