import { addDays, startOfWeek } from 'date-fns';
import type { Appointment, Patient } from '@/types';
import { db } from './index';
import { DEFAULT_SETTINGS } from './settings';
import { fmtISO } from '@/utils/dateUtils';

const SEED_PATIENTS: Omit<Patient, 'created_at' | 'updated_at'>[] = [
  { id: 'p1',  name: 'Aanya Sharma',      phone: '9821045673', age: 32, gender: 'female', blood_group: 'O+',  address: '12, Hill Road, Bandra W, Mumbai', notes: 'Mild dust allergy. Prefers morning slots.' },
  { id: 'p2',  name: 'Rohan Iyer',        phone: '9967215408', age: 41, gender: 'male',   blood_group: 'B+',  address: 'A-302, Lokhandwala, Andheri W',    notes: 'Hypertension. On Telmisartan 40mg.' },
  { id: 'p3',  name: 'Meera Krishnan',    phone: '9819344521', age: 58, gender: 'female', blood_group: 'A+',  address: '204, Worli Sea Face, Mumbai',      notes: 'Type 2 diabetic. HbA1c Jan: 7.4' },
  { id: 'p4',  name: 'Vikram Bhatia',     phone: '9930117854', age: 29, gender: 'male',   blood_group: 'AB+', address: 'Flat 7, Carter Road, Khar W',      notes: '' },
  { id: 'p5',  name: 'Priya Nair',        phone: '9892034112', age: 35, gender: 'female', blood_group: 'O-',  address: 'Sea Princess, Juhu',               notes: 'Postpartum follow-up.' },
  { id: 'p6',  name: 'Arjun Kapoor',      phone: '9870122389', age: 47, gender: 'male',   blood_group: 'A-',  address: 'Versova, Andheri W',               notes: 'Migraine, episodic.' },
  { id: 'p7',  name: 'Devika Menon',      phone: '9821907654', age: 26, gender: 'female', blood_group: 'B+',  address: 'Pali Hill, Bandra',                notes: '' },
  { id: 'p8',  name: 'Sandeep Reddy',     phone: '9819887124', age: 52, gender: 'male',   blood_group: 'O+',  address: 'Powai Lake View',                  notes: 'Annual checkup patient.' },
  { id: 'p9',  name: 'Kavita Joshi',      phone: '9920556643', age: 38, gender: 'female', blood_group: 'AB-', address: 'Khar Danda, Khar W',               notes: '' },
  { id: 'p10', name: 'Tarun Malhotra',    phone: '9967741230', age: 60, gender: 'male',   blood_group: 'A+',  address: 'Marine Drive, Churchgate',         notes: 'Cardiac follow-up.' },
  { id: 'p11', name: 'Ishaan Pillai',     phone: '9892556712', age: 8,  gender: 'male',   blood_group: 'B+',  address: 'Bandra E',                         notes: 'Paediatric. Asthma — inhaler PRN.' },
  { id: 'p12', name: 'Latha Subramanian', phone: '9819077432', age: 64, gender: 'female', blood_group: 'O+',  address: 'Matunga',                          notes: 'Knee osteoarthritis. Bilateral.' },
];

interface SeedAppt {
  patient: string;
  dayOffset: number; // relative to Monday of current week
  time: string;
  status: Appointment['status'];
  payment: Appointment['payment_status'];
  reason: string;
  notes?: string;
}

const SEED_APPTS: SeedAppt[] = [
  // Monday (offset 0) — completed
  { patient: 'p3',  dayOffset: 0, time: '09:30', status: 'completed', payment: 'paid',   reason: 'Diabetic review + Rx refill', notes: 'Sugar levels stable. Continue Metformin 500 BD.' },
  { patient: 'p10', dayOffset: 0, time: '10:00', status: 'completed', payment: 'paid',   reason: 'BP check',                    notes: 'BP 132/84. Continue meds.' },
  { patient: 'p4',  dayOffset: 0, time: '11:15', status: 'completed', payment: 'unpaid', reason: 'Sore throat',                 notes: 'Pharyngitis. Azithro 500 x 3d.' },
  { patient: 'p7',  dayOffset: 0, time: '17:30', status: 'no_show',   payment: 'unpaid', reason: 'General consult' },
  { patient: 'p6',  dayOffset: 0, time: '18:00', status: 'completed', payment: 'paid',   reason: 'Migraine follow-up',          notes: 'Reduced frequency.' },
  // Tuesday (offset 1)
  { patient: 'p11', dayOffset: 1, time: '09:00', status: 'completed', payment: 'paid',   reason: 'Asthma review',               notes: 'PEFR good.' },
  { patient: 'p2',  dayOffset: 1, time: '10:15', status: 'completed', payment: 'paid',   reason: 'BP check',                    notes: 'BP 138/88.' },
  { patient: 'p9',  dayOffset: 1, time: '12:00', status: 'completed', payment: 'unpaid', reason: 'Acid reflux',                 notes: 'GERD. Pantoprazole 40mg OD.' },
  { patient: 'p5',  dayOffset: 1, time: '17:30', status: 'completed', payment: 'paid',   reason: 'Postpartum check' },
  { patient: 'p12', dayOffset: 1, time: '19:00', status: 'completed', payment: 'paid',   reason: 'Knee pain',                   notes: 'Diclofenac PRN.' },
  // Wednesday (offset 2) — today-ish
  { patient: 'p1',  dayOffset: 2, time: '09:00', status: 'completed',       payment: 'paid',   reason: 'Allergic rhinitis' },
  { patient: 'p8',  dayOffset: 2, time: '09:30', status: 'completed',       payment: 'paid',   reason: 'Annual checkup' },
  { patient: 'p3',  dayOffset: 2, time: '10:00', status: 'completed',       payment: 'unpaid', reason: 'HbA1c review' },
  { patient: 'p6',  dayOffset: 2, time: '10:30', status: 'in_consultation', payment: 'unpaid', reason: 'Headache, 3 days' },
  { patient: 'p10', dayOffset: 2, time: '11:00', status: 'arrived',         payment: 'unpaid', reason: 'Cardiac follow-up' },
  { patient: 'p4',  dayOffset: 2, time: '11:30', status: 'arrived',         payment: 'unpaid', reason: 'Skin rash on forearm' },
  { patient: 'p11', dayOffset: 2, time: '12:00', status: 'scheduled',       payment: 'unpaid', reason: 'Inhaler refill' },
  { patient: 'p2',  dayOffset: 2, time: '17:30', status: 'scheduled',       payment: 'unpaid', reason: 'BP review' },
  { patient: 'p9',  dayOffset: 2, time: '18:00', status: 'scheduled',       payment: 'unpaid', reason: 'Follow-up' },
  { patient: 'p7',  dayOffset: 2, time: '18:30', status: 'scheduled',       payment: 'unpaid', reason: 'Cold & cough' },
  { patient: 'p5',  dayOffset: 2, time: '19:30', status: 'scheduled',       payment: 'unpaid', reason: 'Iron levels review' },
  // Thursday (offset 3)
  { patient: 'p12', dayOffset: 3, time: '09:30', status: 'scheduled', payment: 'unpaid', reason: 'Knee — physio progress' },
  { patient: 'p1',  dayOffset: 3, time: '10:00', status: 'scheduled', payment: 'unpaid', reason: 'Allergy follow-up' },
  { patient: 'p8',  dayOffset: 3, time: '11:15', status: 'scheduled', payment: 'unpaid', reason: 'Bloods review' },
  { patient: 'p6',  dayOffset: 3, time: '17:30', status: 'scheduled', payment: 'unpaid', reason: 'Headache review' },
  { patient: 'p3',  dayOffset: 3, time: '18:30', status: 'scheduled', payment: 'unpaid', reason: 'Diabetic foot check' },
  // Friday (offset 4)
  { patient: 'p2',  dayOffset: 4, time: '09:00', status: 'scheduled', payment: 'unpaid', reason: 'BP monitoring' },
  { patient: 'p4',  dayOffset: 4, time: '10:30', status: 'scheduled', payment: 'unpaid', reason: 'Rash review' },
  { patient: 'p11', dayOffset: 4, time: '11:30', status: 'scheduled', payment: 'unpaid', reason: 'Cough, 2 days' },
  { patient: 'p10', dayOffset: 4, time: '17:30', status: 'scheduled', payment: 'unpaid', reason: 'ECG review' },
  { patient: 'p9',  dayOffset: 4, time: '19:00', status: 'scheduled', payment: 'unpaid', reason: 'GERD review' },
  // Saturday (offset 5)
  { patient: 'p5',  dayOffset: 5, time: '09:30', status: 'scheduled', payment: 'unpaid', reason: 'Postpartum' },
  { patient: 'p7',  dayOffset: 5, time: '10:15', status: 'scheduled', payment: 'unpaid', reason: 'General' },
  { patient: 'p12', dayOffset: 5, time: '11:00', status: 'scheduled', payment: 'unpaid', reason: 'Knee review' },
];

let seedPromise: Promise<void> | null = null;

export function seedIfEmpty(): Promise<void> {
  if (!seedPromise) seedPromise = doSeed();
  return seedPromise;
}

async function doSeed(): Promise<void> {
  const count = await db.patients.count();
  if (count > 0) return;

  const now = Date.now();
  const patients: Patient[] = SEED_PATIENTS.map((p) => ({ ...p, created_at: now, updated_at: now }));
  await db.patients.bulkAdd(patients);

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const appts: Appointment[] = SEED_APPTS.map((s, idx) => ({
    id: `seed_a${idx + 1}`,
    patient_id: s.patient,
    date: fmtISO(addDays(monday, s.dayOffset)),
    time_slot: s.time,
    duration_mins: 15,
    status: s.status,
    payment_status: s.payment,
    reason: s.reason,
    visit_notes: s.notes ?? '',
    created_at: now,
    updated_at: now,
  }));
  await db.appointments.bulkAdd(appts);

  await db.settings.put({ ...DEFAULT_SETTINGS, updated_at: now });
}
