import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Where is my patient data stored?',
    a: 'In the current version, all patient and appointment data lives in your device’s secure browser storage (IndexedDB) — it never leaves your clinic. A multi-device sync option backed by your own private server is on the roadmap.',
  },
  {
    q: 'Do I need an internet connection?',
    a: 'Only the first time you open the app. After that, Sahyog works fully offline — booking, status updates, notes, everything. It’s built as an offline-first Progressive Web App.',
  },
  {
    q: 'What devices does it run on?',
    a: 'Any modern phone, tablet, or computer with a browser — Android, iPhone, Windows, Mac. No installation from an app store; just open the link and optionally add it to your home screen.',
  },
  {
    q: 'How long does setup take?',
    a: 'About an afternoon. We configure your working hours, slot duration, and clinic branding for you. Training a receptionist takes around fifteen minutes — the booking flow is three steps.',
  },
  {
    q: 'Can it handle my clinic’s split shifts and lunch breaks?',
    a: 'Yes — per-day morning and evening sessions, weekly off-days, daily recurring breaks, and one-time blocks are all configurable. The booking calendar honours every rule automatically.',
  },
  {
    q: 'What does it cost?',
    a: 'Pricing depends on your clinic’s needs — single doctor vs. multiple, custom features, and hosting preferences. Book a demo and we’ll work out a plan together.',
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl bg-surface overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={open}
      >
        <span className="text-[15px] font-semibold text-ink">{q}</span>
        <ChevronDown
          size={18}
          className={`text-ink-3 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <p className="px-5 pb-4 pt-0 text-[14px] text-ink-2 leading-relaxed m-0">{a}</p>
      )}
    </div>
  );
}

export function Faq() {
  return (
    <section id="faq" className="max-w-3xl mx-auto px-5 py-20 md:py-24">
      <div className="text-center mb-10">
        <span className="text-[12.5px] font-bold tracking-wide uppercase text-primary-dark">
          FAQ
        </span>
        <h2 className="text-[28px] md:text-[36px] font-extrabold tracking-tight text-ink leading-tight mt-3 m-0">
          Questions doctors ask us.
        </h2>
      </div>
      <div className="flex flex-col gap-3">
        {FAQS.map((f) => (
          <FaqItem key={f.q} q={f.q} a={f.a} />
        ))}
      </div>
    </section>
  );
}
