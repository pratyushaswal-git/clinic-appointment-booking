import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Check, Phone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { Avatar } from '@/components/ui/Avatar';
import { useUI } from '@/store/ui';
import { usePatient } from '@/hooks/useData';
import { deletePatient, updatePatient } from '@/db/patients';
import { toast } from '@/store/toast';
import { BLOOD_GROUPS, GENDERS } from '@/constants';
import type { Gender } from '@/types';

interface FormState {
  name: string;
  phone: string;
  age: string;
  gender: Gender;
  blood_group: string;
  address: string;
  notes: string;
}

export function PatientDrawer() {
  const editingId = useUI((s) => s.editingPatientId);
  const close = useUI((s) => s.closePatientEdit);
  const openConfirm = useUI((s) => s.openConfirm);
  const patient = usePatient(editingId);
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!patient) {
      setForm(null);
      return;
    }
    setForm({
      name: patient.name,
      phone: patient.phone,
      age: patient.age ? String(patient.age) : '',
      gender: patient.gender,
      blood_group: patient.blood_group ?? '',
      address: patient.address ?? '',
      notes: patient.notes ?? '',
    });
  }, [patient?.id, patient?.updated_at]);

  if (!editingId || !patient || !form) return null;

  const canSave = form.name.trim().length > 0 && form.phone.length === 10;

  async function save() {
    if (!form || !canSave || saving) return;
    setSaving(true);
    try {
      await updatePatient(editingId!, {
        name: form.name.trim(),
        phone: form.phone,
        age: form.age ? Number(form.age) : null,
        gender: form.gender,
        blood_group: form.blood_group,
        address: form.address.trim(),
        notes: form.notes.trim(),
      });
      close();
      toast({ variant: 'success', title: 'Patient updated', description: form.name.trim() });
    } catch (err) {
      console.error(err);
      toast({
        variant: 'error',
        title: 'Could not save changes',
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div
        onClick={close}
        className="fixed inset-0 z-40"
        style={{ background: 'var(--c-scrim)', backdropFilter: 'blur(2px)' }}
      />
      <div className="fixed top-0 right-0 bottom-0 w-full sm:w-[460px] bg-surface shadow-2xl flex flex-col z-50 animate-slide-right">
        <div className="flex items-center justify-between px-5 pt-4 pb-3.5 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={form.name || patient.name} size={40} />
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-ink truncate">Edit patient</div>
              <div className="text-[11.5px] text-ink-3">Update profile details</div>
            </div>
          </div>
          <button
            onClick={close}
            className="p-1.5 rounded-md text-ink-2 hover:bg-bg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-6 flex flex-col gap-3.5">
          <Field label="Full name" required>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
              autoFocus
            />
          </Field>

          <Field label="Phone" required hint="10-digit Indian mobile">
            <Input
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
              }
              placeholder="98XXXXXXXX"
              mono
              prefix={<Phone size={15} />}
            />
          </Field>

          <div className="grid gap-2" style={{ gridTemplateColumns: '90px 1fr 1fr' }}>
            <Field label="Age">
              <Input
                value={form.age}
                onChange={(e) =>
                  setForm({ ...form, age: e.target.value.replace(/\D/g, '').slice(0, 3) })
                }
                placeholder="—"
                mono
              />
            </Field>
            <Field label="Gender">
              <Select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                options={[...GENDERS]}
              />
            </Field>
            <Field label="Blood group">
              <Select
                value={form.blood_group}
                onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                options={[{ value: '', label: '—' }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))]}
              />
            </Field>
          </div>

          <Field label="Address" hint="Optional">
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="House, street, area"
            />
          </Field>

          <Field label="Doctor's notes" hint="General notes about this patient (not visit-specific)">
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. diabetic, allergic to penicillin"
              className="w-full min-h-[90px] p-3 border border-border rounded-lg text-[13.5px] text-ink resize-y outline-none bg-surface focus:border-primary"
              style={{ fontFamily: 'inherit' }}
            />
          </Field>
        </div>

        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-border bg-bg">
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={() =>
              openConfirm({
                title: 'Delete this patient?',
                message: `${patient!.name}'s profile will be removed from the patient list. Any upcoming appointments will be cancelled; past visit history is preserved.`,
                confirmLabel: 'Delete patient',
                danger: true,
                onConfirm: async () => {
                  const name = patient!.name;
                  const { cancelledCount } = await deletePatient(editingId!);
                  close();
                  if (location.pathname.startsWith(`/app/patients/${editingId}`)) {
                    navigate('/app/patients');
                  }
                  toast({
                    variant: 'info',
                    title: 'Patient deleted',
                    description:
                      cancelledCount > 0
                        ? `${name} · ${cancelledCount} upcoming appointment${cancelledCount > 1 ? 's' : ''} cancelled`
                        : name,
                  });
                },
              })
            }
          >
            Delete
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!canSave || saving}
              icon={<Check size={15} />}
              onClick={save}
            >
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
