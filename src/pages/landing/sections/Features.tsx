import type { ReactNode } from 'react';
import {
  CalendarDays,
  Zap,
  ClipboardList,
  Users,
  Settings2,
  DatabaseZap,
} from 'lucide-react';

interface Feature {
  id: string;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  image: string;
  alt: string;
}

const FEATURES: Feature[] = [
  {
    id: 'calendar',
    icon: <CalendarDays size={20} />,
    eyebrow: 'Smart calendar',
    title: 'The whole week, at a glance.',
    body: 'Seven days, every slot, every patient — colour-coded so free time, busy time, and closed time are obvious from across the room. Today is always highlighted. Switch to Day or Agenda view with one click.',
    bullets: [
      'Click any free slot to book it instantly',
      'Live stat strip: total, completed, pending, unpaid',
      "Today's queue rail with a “Next up” indicator",
    ],
    image: '/landing/dashboard-week.png',
    alt: 'Week calendar view',
  },
  {
    id: 'booking',
    icon: <Zap size={20} />,
    eyebrow: '30-second booking',
    title: 'Book a visit faster than the phone call ends.',
    body: 'Type a few letters of a name or digits of a phone number — matching patients appear as you type. First-time patient? A small form expands right inside the booking drawer. No separate page, no detour.',
    bullets: [
      'Live search by name or phone, no Enter key needed',
      'Inline new-patient creation with duplicate-phone guard',
      'Slot grid honours working hours; past slots auto-disable',
    ],
    image: '/landing/booking-search.png',
    alt: 'Booking drawer with live patient search',
  },
  {
    id: 'lifecycle',
    icon: <ClipboardList size={20} />,
    eyebrow: 'Appointment lifecycle',
    title: 'From “scheduled” to “completed” in single taps.',
    body: 'Every appointment moves through a clear status flow — Scheduled, Arrived, In Consultation, Completed. Mark payments, capture consultation notes, reschedule, or record a no-show, all from one drawer.',
    bullets: [
      'One-click status flow with instant calendar updates',
      'Paid / Unpaid toggle and free-text visit notes',
      'Cancellations keep the record — with reason and one-tap Restore',
    ],
    image: '/landing/appt-detail.png',
    alt: 'Appointment detail drawer with status flow',
  },
  {
    id: 'patients',
    icon: <Users size={20} />,
    eyebrow: 'Patient records',
    title: 'Every patient, every visit, one tap away.',
    body: '“Has she been here before?” is answered in two seconds. Search the directory by name or phone, open the profile, and the full visit history — notes, payments, diagnoses — is right there.',
    bullets: [
      'Instant filtering as you type',
      'Profile with demographics, blood group, and doctor’s notes',
      'Chronological visit history with status and payment badges',
    ],
    image: '/landing/patient-detail.png',
    alt: 'Patient profile with visit history',
  },
  {
    id: 'schedule',
    icon: <Settings2 size={20} />,
    eyebrow: 'Configurable schedule',
    title: 'Your hours, your sessions, your breaks.',
    body: 'Indian clinics rarely run 9-to-5. Set morning and evening sessions per day, pick a slot duration of 10–30 minutes, mark weekly off-days, and block daily or one-time breaks. The calendar respects every rule automatically.',
    bullets: [
      'Per-day working hours with split sessions',
      'Slot duration: 10 / 15 / 20 / 30 minutes',
      'Daily breaks (lunch) or one-time blocks (a conference)',
    ],
    image: '/landing/settings-hours.png',
    alt: 'Working hours settings',
  },
  {
    id: 'offline',
    icon: <DatabaseZap size={20} />,
    eyebrow: 'Offline-first data',
    title: 'Power cut? Slow internet? Keeps working.',
    body: 'Every read and write happens on the device first — instant, even with no connection. Your patient data lives in the browser’s secure local storage, not on a third-party cloud.',
    bullets: [
      'Calendar renders instantly from local data',
      'Book, update, and take notes fully offline',
      'No third-party SaaS holding your patient list',
    ],
    image: '/landing/dashboard-day.png',
    alt: 'Day view rendering from local data',
  },
];

export function Features() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-5 py-20 md:py-28">
      <div className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
        <span className="text-[12.5px] font-bold tracking-wide uppercase text-primary-dark">
          Features
        </span>
        <h2 className="text-[30px] md:text-[40px] font-extrabold tracking-tight text-ink leading-tight mt-3 m-0">
          Everything a clinic needs.
          <br />
          Nothing it doesn't.
        </h2>
        <p className="text-[15.5px] text-ink-2 leading-relaxed mt-4 mb-0">
          Six tightly-focused modules, each built around one rule: every common
          action should take one click, one tap, or one second.
        </p>
      </div>

      <div className="flex flex-col gap-20 md:gap-28">
        {FEATURES.map((f, i) => (
          <div
            key={f.id}
            className={`flex flex-col gap-8 md:gap-14 items-center md:flex-row ${
              i % 2 === 1 ? 'md:flex-row-reverse' : ''
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="rounded-2xl border border-border bg-bg p-3 shadow-xl shadow-[rgba(15,23,42,0.10)]">
                <img
                  src={f.image}
                  alt={f.alt}
                  className="w-full block rounded-lg border border-border"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="flex-1 min-w-0 max-w-lg">
              <span className="inline-flex items-center gap-2 text-[13px] font-bold text-primary-dark">
                <span className="w-9 h-9 rounded-xl bg-primary-light flex items-center justify-center">
                  {f.icon}
                </span>
                {f.eyebrow}
              </span>
              <h3 className="text-[24px] md:text-[28px] font-bold tracking-tight text-ink leading-snug mt-4 m-0">
                {f.title}
              </h3>
              <p className="text-[15px] text-ink-2 leading-relaxed mt-3.5 mb-0">{f.body}</p>
              <ul className="mt-5 flex flex-col gap-2.5 list-none p-0 m-0">
                {f.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-[14px] text-ink-2">
                    <span className="mt-[3px] w-[18px] h-[18px] rounded-full bg-primary-light text-primary-dark flex items-center justify-center text-[11px] font-bold shrink-0">
                      ✓
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
