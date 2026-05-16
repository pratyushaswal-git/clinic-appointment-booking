export type Gender = 'male' | 'female' | 'other';
export type BloodGroup = 'A+' | 'B+' | 'O+' | 'AB+' | 'A-' | 'B-' | 'O-' | 'AB-';

export type AppointmentStatus =
  | 'scheduled'
  | 'arrived'
  | 'in_consultation'
  | 'completed'
  | 'no_show'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'paid';

export interface Patient {
  id: string;
  name: string;
  phone: string;
  age?: number | null;
  gender: Gender;
  blood_group?: string;
  address?: string;
  notes?: string;
  created_at: number;
  updated_at: number;
  is_deleted?: boolean;
}

export interface Appointment {
  id: string;
  patient_id: string;
  date: string; // YYYY-MM-DD
  time_slot: string; // HH:MM
  duration_mins: number;
  status: AppointmentStatus;
  cancellation_reason?: string;
  visit_notes?: string;
  reason?: string;
  payment_status: PaymentStatus;
  created_at: number;
  updated_at: number;
  is_deleted?: boolean;
}

export interface WorkingHourBlock {
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface DayWorkingHours {
  day: number; // 0=Sun..6=Sat
  blocks: WorkingHourBlock[]; // empty array = closed
}

export interface BreakTime {
  id: string;
  date: string | null; // null = recurring
  start: string;
  end: string;
  recurring: boolean;
  label?: string;
}

export interface Settings {
  id: 'clinic_settings';
  clinic_name: string;
  doctor_name: string;
  slot_duration: 10 | 15 | 20 | 30;
  working_hours: DayWorkingHours[];
  break_times: BreakTime[];
  updated_at: number;
}
