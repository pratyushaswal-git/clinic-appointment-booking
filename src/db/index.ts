import Dexie, { type Table } from 'dexie';
import type { Appointment, Patient, Settings } from '@/types';

export class ClinicDB extends Dexie {
  patients!: Table<Patient, string>;
  appointments!: Table<Appointment, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super('sahyog-clinic');
    this.version(1).stores({
      patients: 'id, phone, name, is_deleted',
      appointments: 'id, patient_id, date, [date+time_slot], status, is_deleted',
      settings: 'id',
    });
  }
}

export const db = new ClinicDB();

export function uid(prefix = ''): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
