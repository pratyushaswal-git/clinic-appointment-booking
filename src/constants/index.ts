import type { AppointmentStatus, BloodGroup } from '@/types';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];

export const GENDERS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'other', label: 'Other' },
] as const;

export const SLOT_DURATIONS = [10, 15, 20, 30] as const;

export interface StatusMeta {
  label: string;
  color: string;
  bg: string;
}

export const STATUS_META: Record<AppointmentStatus, StatusMeta> = {
  scheduled:       { label: 'Scheduled',        color: '#64748B', bg: '#F1F5F9' },
  arrived:         { label: 'Arrived',          color: '#0369A1', bg: '#E0F2FE' },
  in_consultation: { label: 'In consultation',  color: '#7C2D12', bg: '#FFEDD5' },
  completed:       { label: 'Completed',        color: '#047857', bg: '#D1FAE5' },
  no_show:         { label: 'No-show',          color: '#B91C1C', bg: '#FEE2E2' },
  cancelled:       { label: 'Cancelled',        color: '#64748B', bg: '#F1F5F9' },
};

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
