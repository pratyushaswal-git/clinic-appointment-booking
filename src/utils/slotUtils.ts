import type { Appointment, BreakTime, DayWorkingHours, Settings, WorkingHourBlock } from '@/types';
import { fmtISO, parseISO } from './dateUtils';

export function isPastSlot(iso: string, slot: string, now: Date = new Date()): boolean {
  const today = fmtISO(now);
  if (iso < today) return true;
  if (iso > today) return false;
  const [h, m] = slot.split(':').map(Number);
  return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
}

function toMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function breaksForDate(iso: string, settings: Settings): BreakTime[] {
  return (settings.break_times ?? []).filter(
    (b) => (b.recurring && b.date == null) || b.date === iso
  );
}

export function generateSlots(blocks: WorkingHourBlock[], durationMins: number): string[] {
  if (!blocks?.length) return [];
  const out: string[] = [];
  for (const blk of blocks) {
    const [sh, sm] = blk.start.split(':').map(Number);
    const [eh, em] = blk.end.split(':').map(Number);
    let cur = sh * 60 + sm;
    const end = eh * 60 + em;
    while (cur < end) {
      out.push(`${String(Math.floor(cur / 60)).padStart(2, '0')}:${String(cur % 60).padStart(2, '0')}`);
      cur += durationMins;
    }
  }
  return out;
}

export function slotsForDate(iso: string, settings: Settings): string[] {
  const wd = parseISO(iso).getDay();
  const day = settings.working_hours.find((w) => w.day === wd);
  const all = generateSlots(day?.blocks ?? [], settings.slot_duration);
  const breaks = breaksForDate(iso, settings);
  if (!breaks.length) return all;
  return all.filter((s) => {
    const slotStart = toMinutes(s);
    const slotEnd = slotStart + settings.slot_duration;
    return !breaks.some((b) => slotStart < toMinutes(b.end) && slotEnd > toMinutes(b.start));
  });
}

export function blocksForDate(iso: string, settings: Settings): WorkingHourBlock[] {
  const wd = parseISO(iso).getDay();
  return settings.working_hours.find((w) => w.day === wd)?.blocks ?? [];
}

export function takenSlotsForDate(iso: string, appts: Appointment[]): Set<string> {
  return new Set(
    appts.filter((a) => a.date === iso && a.status !== 'cancelled').map((a) => a.time_slot)
  );
}

export function dayWorkingHours(date: string, settings: Settings): DayWorkingHours | undefined {
  const wd = parseISO(date).getDay();
  return settings.working_hours.find((w) => w.day === wd);
}
