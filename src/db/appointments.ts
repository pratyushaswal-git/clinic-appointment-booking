import type { Appointment } from '@/types';
import { db, uid } from './index';

export async function listAppointments(): Promise<Appointment[]> {
  return (await db.appointments.toArray()).filter((a) => !a.is_deleted);
}

export async function getAppointment(id: string): Promise<Appointment | undefined> {
  return db.appointments.get(id);
}

export async function appointmentsForDate(date: string): Promise<Appointment[]> {
  return (await db.appointments.where('date').equals(date).toArray()).filter((a) => !a.is_deleted);
}

export async function appointmentsForPatient(patientId: string): Promise<Appointment[]> {
  return (await db.appointments.where('patient_id').equals(patientId).toArray()).filter(
    (a) => !a.is_deleted
  );
}

export async function createAppointment(
  data: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>
): Promise<Appointment> {
  const now = Date.now();
  const appt: Appointment = { ...data, id: uid('a_'), created_at: now, updated_at: now };
  await db.appointments.add(appt);
  return appt;
}

export async function updateAppointment(id: string, patch: Partial<Appointment>): Promise<void> {
  await db.appointments.update(id, { ...patch, updated_at: Date.now() });
}

export async function cancelAppointment(id: string, reason?: string): Promise<void> {
  await db.appointments.update(id, {
    status: 'cancelled',
    cancellation_reason: reason ?? '',
    updated_at: Date.now(),
  });
}
