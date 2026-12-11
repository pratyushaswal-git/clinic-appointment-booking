# Sahyog: clinic appointment booking

An appointment book for a small clinic in India, used by the doctor or the receptionist. The goal is to book
a patient who phones in within 30 seconds: type their phone number, and if they've visited before their
details fill in; if not, add a name and age on the spot. It installs on a phone as a PWA, works with no
connection, and everything opens instantly because the data lives on the device.

**Live:** https://clinic-appointment-booking-blush.vercel.app (the demo app is at `/app`; the sign-in
details are already filled in)

![Week view of the appointment calendar](public/landing/dashboard-week.png)

---

## Features

- **Calendar:** week, day and agenda views. Free slots are empty and booked ones show the patient, with today
  highlighted. Tap a free slot to book it.
- **Booking in one drawer:** search by phone number as you type, create a new patient inline, then pick a
  slot. Only slots inside working hours are offered, past slots and slots already taken can't be picked, and
  a phone number that already belongs to another patient is flagged.
- **Appointment status** in one tap: scheduled, arrived, in consultation, completed or no-show. Scheduled
  appointments from earlier days are marked as no-shows when the app opens, so the record stays honest.
- **Consultation notes** and a paid or unpaid flag on every appointment.
- **Patients:** instant search by name or phone, a profile with full visit history, editable details.
- **Settings:** clinic and doctor name, working hours (including split shifts), slot length (10 to 30
  minutes) and break times.
- **Indian defaults:** 10-digit mobile numbers, DD/MM/YYYY dates, rupees.
- **Light and dark themes**, a sidebar on desktop and a bottom tab bar on phones.
- **Marketing site** at `/`: product tour, FAQ, privacy and terms (written for India's DPDP Act), and a
  book-a-demo form.

## How it's built

| | |
|---|---|
| UI | React 19, TypeScript, React Router 7 |
| Build | Vite 8 |
| Storage | Dexie (IndexedDB), with Zustand for UI state |
| Offline | `vite-plugin-pwa` (Workbox), manifest scoped to `/app` |
| Styling | Tailwind CSS, lucide icons, date-fns |
| Contact form | A Vercel serverless function (`api/contact.ts`) that sends email through Resend |
| Testing | A Playwright script with 16 end-to-end checks on the marketing site and app routing |
| Hosting | Vercel |

Some decisions worth pointing out:

- **Local-first, on purpose.** Reads and writes go to IndexedDB, so the app is as fast with no signal as
  with one. The schema uses plain field names that map one-to-one onto a future MySQL backend.
- **The landing page never touches the database.** Opening the database, seeding demo data and the
  no-show sweep run only when the app shell mounts, so marketing visitors don't create an IndexedDB at all
  (the QA script checks this).
- **A small service worker.** Landing-page images are kept out of the precache, so installing the app
  downloads about 0.5 MB.
- **Generated sales material.** `npm run brochure` screenshots the live app with Playwright (light and dark,
  desktop and phone) and renders an 18-page A4 PDF brochure with headless Chromium.

## Status and roadmap

This is the first phase: a complete single-device app with a demo login. Planned next:

- **Phase 2:** a PHP and MySQL backend with JWT sign-in, and a sync engine so the clinic PC and the doctor's
  phone share one schedule (server wins on conflict, with a notice).
- **Phase 3:** invoices, WhatsApp reminders, monthly reports and CSV export.

## Run it locally

You need Node 20+.

```bash
npm install
cp .env.example .env   # demo login; the Resend variables are only for the contact form
npm run dev            # http://localhost:5173
```

## Commands

```bash
npm run dev              # dev server
npm run build            # type-check and production build
npm run lint             # ESLint
npm run preview          # serve the build
node scripts/landing-qa.mjs   # Playwright checks (expects the dev server on :5173)
npm run brochure         # capture screenshots and build the PDF brochure
```

## Project layout

```
api/contact.ts            # book-a-demo form → Resend
src/
├── pages/                # Dashboard, Patients, Patient detail, Settings, Login
├── pages/landing/        # marketing site
├── components/
│   ├── calendar/         # week grid, day view, agenda, today panel
│   ├── appointments/     # booking drawer, appointment detail
│   └── layout/, patients/, shared/, ui/
├── db/                   # Dexie schema, queries, seed data
├── store/                # Zustand
└── utils/                # slot maths, formatting, manifest
scripts/                  # icons, brochure, landing assets, QA
```

## Author

Built by [Pratyush](https://pratyushbuilds.com/engineering), a software engineer in Hyderabad, India.

## License

© Pratyush. The source is public to read and learn from. It is not licensed for reuse or
redistribution.
