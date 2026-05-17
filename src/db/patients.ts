import type { Patient } from '@/types';
import { db, uid } from './index';
import { todayISO } from '@/utils/dateUtils';

export async function listPatients(): Promise<Patient[]> {
  return (await db.patients.toArray()).filter((p) => !p.is_deleted).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getPatient(id: string): Promise<Patient | undefined> {
  return db.patients.get(id);
}

export async function searchPatients(q: string): Promise<Patient[]> {
  const all = await listPatients();
  if (!q) return all;
  const s = q.toLowerCase();
  const digits = q.replace(/\D/g, '');
  return all.filter(
    (p) => p.name.toLowerCase().includes(s) || (digits && p.phone.includes(digits))
  );
}

export async function findPatientByPhone(phone: string): Promise<Patient | undefined> {
  if (!phone) return undefined;
  const all = await db.patients.toArray();
  return all.find((p) => !p.is_deleted && p.phone.startsWith(phone));
}

export async function createPatient(
  data: Omit<Patient, 'id' | 'created_at' | 'updated_at'>
): Promise<Patient> {
  const now = Date.now();
  const patient: Patient = { ...data, id: uid('p_'), created_at: now, updated_at: now };
  await db.patients.add(patient);
  return patient;
}

export async function updatePatient(id: string, patch: Partial<Patient>): Promise<void> {
  await db.patients.update(id, { ...patch, updated_at: Date.now() });
}

export async function deletePatient(id: string): Promise<{ cancelledCount: number }> {
  const now = Date.now();
  const today = todayISO();
  const future = await db.appointments
    .where('patient_id')
    .equals(id)
    .filter(
      (a) =>
        !a.is_deleted &&
        a.date >= today &&
        ['scheduled', 'arrived', 'in_consultation'].includes(a.status)
    )
    .toArray();
  await db.transaction('rw', db.patients, db.appointments, async () => {
    await db.patients.update(id, { is_deleted: true, updated_at: now });
    for (const a of future) {
      await db.appointments.update(a.id, {
        status: 'cancelled',
        cancellation_reason: 'Patient removed',
        updated_at: now,
      });
    }
  });
  return { cancelledCount: future.length };
}
