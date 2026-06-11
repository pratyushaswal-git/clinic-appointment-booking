import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Edit3, CalendarPlus } from 'lucide-react';
import { Topbar } from '@/components/shared/Topbar';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PaymentBadge } from '@/components/shared/PaymentBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAppointments, usePatient } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { fmt12, fmtDateShort, fmtPhone, parseISO, todayISO } from '@/utils/dateUtils';
import { MONTH_SHORT } from '@/constants';

export function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const patient = usePatient(id);
  const appts = useAppointments();
  const openBooking = useUI((s) => s.openBooking);
  const openAppt = useUI((s) => s.openAppt);
  const openPatientEdit = useUI((s) => s.openPatientEdit);
  const navigate = useNavigate();
  const today = todayISO();

  const visits = useMemo(
    () =>
      appts
        .filter((a) => a.patient_id === id)
        .sort((a, b) => (b.date + b.time_slot).localeCompare(a.date + a.time_slot)),
    [appts, id]
  );

  if (!patient) {
    return (
      <div className="flex flex-col h-full">
        <Topbar title="Patient not found" />
        <div className="p-10 text-center text-ink-3">
          <button onClick={() => navigate('/app/patients')} className="text-primary">
            ← All patients
          </button>
        </div>
      </div>
    );
  }

  const completed = visits.filter((v) => v.status === 'completed').length;
  const upcoming = visits.find((v) => v.date >= today && v.status === 'scheduled');

  return (
    <div className="flex flex-col h-full min-h-0">
      <Topbar
        title={patient.name}
        subtitle={
          <>
            <Link to="/app/patients" className="cursor-pointer text-primary">
              ← All patients
            </Link>
            {'  ·  '}
            <span className="font-mono">{fmtPhone(patient.phone)}</span>
          </>
        }
        right={
          <>
            <Button
              variant="secondary"
              icon={<Edit3 size={14} />}
              onClick={() => openPatientEdit(patient.id)}
            >
              Edit details
            </Button>
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => openBooking()}>
              <span className="hidden sm:inline">Book visit</span>
              <span className="sm:hidden">Book</span>
            </Button>
          </>
        }
      />

      <div className="flex-1 overflow-y-auto p-4 bg-bg">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4">
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="flex flex-col items-center gap-3">
              <Avatar name={patient.name} size={64} />
              <div className="text-center">
                <div className="text-base font-bold text-ink">{patient.name}</div>
                <div className="text-xs text-ink-3 mt-0.5">
                  Patient ID · {patient.id.toUpperCase()}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3.5">
              <FieldRow label="Phone" value={fmtPhone(patient.phone)} mono />
              <FieldRow label="Age" value={patient.age ? `${patient.age} years` : '—'} />
              <FieldRow
                label="Gender"
                value={patient.gender[0].toUpperCase() + patient.gender.slice(1)}
              />
              <FieldRow label="Blood group" value={patient.blood_group || '—'} mono />
              <FieldRow label="Address" value={patient.address || '—'} />
              {patient.notes && <FieldRow label="Doctor's notes" value={patient.notes} multiline />}
            </div>

            <div className="mt-5 px-3.5 py-3 bg-primary-tint rounded-[10px] border border-primary-light flex gap-3.5">
              <div className="flex-1">
                <div className="text-[10.5px] font-bold text-primary-dark uppercase tracking-wide">
                  Total visits
                </div>
                <div className="font-mono text-[22px] font-bold text-primary-dark">{completed}</div>
              </div>
              <div className="flex-[1.5]">
                <div className="text-[10.5px] font-bold text-primary-dark uppercase tracking-wide">
                  Next visit
                </div>
                <div className="text-[13px] font-semibold text-primary-dark mt-0.5">
                  {upcoming ? (
                    <>
                      {fmtDateShort(upcoming.date)} · {fmt12(upcoming.time_slot)}
                    </>
                  ) : (
                    <span className="opacity-60">None scheduled</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
              <div>
                <div className="text-[14px] font-bold text-ink">Visit history</div>
                <div className="text-[11.5px] text-ink-3 mt-0.5">
                  {visits.length} record{visits.length === 1 ? '' : 's'} · newest first
                </div>
              </div>
            </div>
            <div className="flex-1">
              {visits.map((v, i) => (
                <div
                  key={v.id}
                  onClick={() => openAppt(v.id)}
                  className="flex gap-4 px-4 py-3.5 cursor-pointer hover:bg-bg"
                  style={{
                    borderBottom: i < visits.length - 1 ? '1px solid var(--c-border)' : 'none',
                  }}
                >
                  <div className="w-[60px] shrink-0 text-center py-1.5 rounded-lg bg-bg">
                    <div className="font-mono text-[16px] font-bold text-ink leading-none">
                      {String(parseISO(v.date).getDate()).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] text-ink-3 uppercase tracking-wide mt-0.5">
                      {MONTH_SHORT[parseISO(v.date).getMonth()]} '
                      {String(parseISO(v.date).getFullYear()).slice(-2)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[13.5px] font-semibold text-ink">
                        {v.reason || 'Consultation'}
                      </span>
                      <StatusBadge status={v.status} size="sm" />
                      <PaymentBadge status={v.payment_status} size="sm" />
                    </div>
                    {v.visit_notes && (
                      <div className="text-[12.5px] text-ink-2 leading-relaxed">
                        {v.visit_notes}
                      </div>
                    )}
                    <div className="text-[11px] text-ink-3 mt-1.5 font-mono">
                      {fmt12(v.time_slot)} · {v.duration_mins} min
                    </div>
                  </div>
                </div>
              ))}
              {visits.length === 0 && (
                <EmptyState
                  icon={<CalendarPlus size={20} />}
                  title="No visits yet"
                  description={`${patient.name} hasn't been seen at the clinic yet. Book a first appointment to start the visit history.`}
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Plus size={14} />}
                      onClick={() => openBooking()}
                    >
                      Book first visit
                    </Button>
                  }
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  value,
  mono,
  multiline,
}: {
  label: string;
  value: string;
  mono?: boolean;
  multiline?: boolean;
}) {
  return (
    <div>
      <div className="text-[10.5px] font-bold text-ink-3 uppercase tracking-wide">{label}</div>
      <div
        className="text-[13px] text-ink mt-1"
        style={{
          fontFamily: mono ? 'JetBrains Mono, ui-monospace, monospace' : 'inherit',
          lineHeight: multiline ? 1.5 : 1.3,
        }}
      >
        {value}
      </div>
    </div>
  );
}
