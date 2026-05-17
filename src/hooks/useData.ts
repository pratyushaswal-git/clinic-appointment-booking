import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db';
import { DEFAULT_SETTINGS } from '@/db/settings';
import type { Appointment, Patient, Settings } from '@/types';

export function usePatients(): Patient[] {
  return (
    useLiveQuery(async () => (await db.patients.toArray()).filter((p) => !p.is_deleted), [], [])
  ) as Patient[];
}

export function useAllPatients(): Patient[] {
  return (useLiveQuery(async () => db.patients.toArray(), [], [])) as Patient[];
}

export function useAppointments(): Appointment[] {
  return (
    useLiveQuery(async () => (await db.appointments.toArray()).filter((a) => !a.is_deleted), [], [])
  ) as Appointment[];
}

export function useSettings(): Settings {
  const s = useLiveQuery(async () => db.settings.get('clinic_settings'), []);
  return (s ?? DEFAULT_SETTINGS) as Settings;
}

export function usePatient(id: string | null | undefined): Patient | undefined {
  return useLiveQuery(async () => (id ? db.patients.get(id) : undefined), [id]);
}

export function useAppointment(id: string | null | undefined): Appointment | undefined {
  return useLiveQuery(async () => (id ? db.appointments.get(id) : undefined), [id]);
}
