import { format, parse, startOfWeek, addDays } from 'date-fns';
import { DAY_FULL, DAY_SHORT, MONTH_SHORT } from '@/constants';

export function parseISO(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function fmtISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function fmtDate(iso: string): string {
  const d = parseISO(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function fmtDateLong(iso: string): string {
  const d = parseISO(iso);
  return `${DAY_FULL[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function fmtDateShort(iso: string): string {
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

export function fmt12(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function fmtPhone(p: string): string {
  if (!p || p.length < 10) return p;
  return `${p.slice(0, 5)} ${p.slice(5)}`;
}

export function todayISO(): string {
  return fmtISO(new Date());
}

export function getWeekDates(anchor: Date = new Date()): string[] {
  const monday = startOfWeek(anchor, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => fmtISO(addDays(monday, i)));
}

export function getDateRange(days: number, anchor: Date = new Date()): string[] {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  return Array.from({ length: days }, (_, i) => fmtISO(addDays(start, i)));
}

export { DAY_SHORT, DAY_FULL, MONTH_SHORT, format, parse };
