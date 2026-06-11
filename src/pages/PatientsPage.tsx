import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, UserSearch, Users } from 'lucide-react';
import { Topbar } from '@/components/shared/Topbar';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/shared/EmptyState';
import { useAppointments, usePatients } from '@/hooks/useData';
import { useUI } from '@/store/ui';
import { fmtDate, fmtPhone } from '@/utils/dateUtils';

export function PatientsPage() {
  const patients = usePatients();
  const appts = useAppointments();
  const openBooking = useUI((s) => s.openBooking);
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    if (!q) return patients;
    const s = q.toLowerCase();
    const digits = q.replace(/\D/g, '');
    return patients.filter(
      (p) => p.name.toLowerCase().includes(s) || (digits && p.phone.includes(digits))
    );
  }, [q, patients]);

  function visitCount(id: string) {
    return appts.filter((a) => a.patient_id === id && a.status !== 'cancelled').length;
  }
  function lastVisit(id: string) {
    return appts
      .filter((a) => a.patient_id === id && a.status === 'completed')
      .sort((a, b) => (b.date + b.time_slot).localeCompare(a.date + a.time_slot))[0]?.date;
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <Topbar
        title="Patients"
        subtitle={`${patients.length} registered · search by name or phone`}
        right={
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => openBooking()}>
            <span className="hidden sm:inline">New appointment</span>
            <span className="sm:hidden">New</span>
          </Button>
        }
      />

      <div className="px-4 md:px-7 pt-4">
        <div className="flex items-center gap-2.5 bg-surface border border-border rounded-[10px] px-3">
          <Search size={17} className="text-ink-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search patients…"
            className="flex-1 h-11 border-none outline-none bg-transparent text-[14.5px] text-ink"
          />
          <span className="text-[11.5px] text-ink-3">
            {filtered.length} of {patients.length}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-bg">
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div
            className="hidden lg:grid px-5 py-2.5 gap-3.5 bg-bg border-b border-border text-[10.5px] font-bold text-ink-3 uppercase tracking-wide"
            style={{ gridTemplateColumns: '1fr 130px 100px 90px 110px 110px' }}
          >
            <span>Patient</span>
            <span>Phone</span>
            <span>Age / Gender</span>
            <span>Blood</span>
            <span>Visits</span>
            <span>Last visit</span>
          </div>
          {filtered.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/app/patients/${p.id}`)}
              className="lg:grid flex items-center gap-3.5 px-5 py-3 border-b border-border cursor-pointer hover:bg-bg"
              style={{ gridTemplateColumns: '1fr 130px 100px 90px 110px 110px' }}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Avatar name={p.name} size={36} />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-ink truncate">{p.name}</div>
                  {p.notes && (
                    <div className="text-[11.5px] text-ink-3 truncate">{p.notes}</div>
                  )}
                </div>
              </div>
              <div className="hidden lg:block text-[12.5px] text-ink-2 font-mono">
                {fmtPhone(p.phone)}
              </div>
              <div className="hidden lg:block text-[12.5px] text-ink-2">
                {p.age ?? '—'}y · {p.gender[0].toUpperCase()}
              </div>
              <div className="hidden lg:block text-[12.5px] text-ink-2 font-mono">
                {p.blood_group || '—'}
              </div>
              <div className="hidden lg:block text-[12.5px] font-semibold text-ink font-mono">
                {visitCount(p.id)}
              </div>
              <div className="hidden lg:block text-[12.5px] text-ink-2 font-mono">
                {lastVisit(p.id) ? fmtDate(lastVisit(p.id)!) : <span className="text-ink-3">—</span>}
              </div>
            </div>
          ))}
          {filtered.length === 0 && patients.length === 0 && (
            <EmptyState
              icon={<Users size={20} />}
              title="No patients yet"
              description="Patients are added automatically when you book their first appointment."
              action={
                <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => openBooking()}>
                  New appointment
                </Button>
              }
            />
          )}
          {filtered.length === 0 && patients.length > 0 && (
            <EmptyState
              icon={<UserSearch size={20} />}
              title="No matches"
              description={`No patient found for “${q}”. Try a different name or phone number.`}
              size="sm"
            />
          )}
        </div>
      </div>
    </div>
  );
}
