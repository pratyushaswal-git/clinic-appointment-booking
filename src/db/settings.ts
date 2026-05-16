import type { Settings } from '@/types';
import { db } from './index';

export const DEFAULT_SETTINGS: Settings = {
  id: 'clinic_settings',
  clinic_name: 'Sahyog Clinic',
  doctor_name: 'A. Mehta',
  slot_duration: 15,
  working_hours: [
    { day: 0, blocks: [] },
    { day: 1, blocks: [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }] },
    { day: 2, blocks: [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }] },
    { day: 3, blocks: [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }] },
    { day: 4, blocks: [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }] },
    { day: 5, blocks: [{ start: '09:00', end: '13:00' }, { start: '17:00', end: '20:00' }] },
    { day: 6, blocks: [{ start: '09:00', end: '13:00' }] },
  ],
  break_times: [],
  updated_at: Date.now(),
};

export async function getSettings(): Promise<Settings> {
  const s = await db.settings.get('clinic_settings');
  return s ?? DEFAULT_SETTINGS;
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const cur = await getSettings();
  const next: Settings = { ...cur, ...patch, id: 'clinic_settings', updated_at: Date.now() };
  await db.settings.put(next);
  return next;
}
