import { Link } from 'react-router-dom';
import { ArrowRight, WifiOff, Smartphone, Lock } from 'lucide-react';

const TRUST_ITEMS = [
  { icon: <WifiOff size={14} />, label: 'Works offline' },
  { icon: <Smartphone size={14} />, label: 'Installs on any phone' },
  { icon: <Lock size={14} />, label: 'Your data stays yours' },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* soft teal radial glow behind the hero */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(900px 420px at 50% -80px, rgba(13,148,136,0.14), transparent 70%)',
        }}
      />
      <div className="relative max-w-6xl mx-auto px-5 pt-16 md:pt-24 pb-10 text-center">
        <span className="inline-block text-[12.5px] font-bold tracking-wide uppercase text-primary-dark bg-primary-light rounded-full px-3.5 py-1.5 mb-6">
          Built for Indian clinics
        </span>
        <h1 className="text-[38px] md:text-[56px] leading-[1.08] font-extrabold tracking-tight text-ink max-w-3xl mx-auto m-0">
          Run your clinic{' '}
          <span className="text-primary">like clockwork.</span>
        </h1>
        <p className="text-[16.5px] md:text-[19px] text-ink-2 leading-relaxed max-w-2xl mx-auto mt-5 mb-0">
          Sahyog is a fast, friendly appointment and patient management system —
          built so a receptionist can book a visit in under thirty seconds, even
          on a phone call.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-8">
          <Link
            to="/book-demo"
            className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-white bg-primary hover:bg-primary-dark px-7 py-3.5 rounded-xl transition-colors no-underline shadow-lg shadow-[rgba(13,148,136,0.3)]"
          >
            Book a demo <ArrowRight size={17} />
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-ink bg-surface border border-border-strong hover:border-primary hover:text-primary-dark px-7 py-3.5 rounded-xl transition-colors no-underline"
          >
            Try the app — it's live
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-7 text-[13px] font-medium text-ink-2">
          {TRUST_ITEMS.map((t) => (
            <span key={t.label} className="inline-flex items-center gap-1.5">
              <span className="text-primary">{t.icon}</span> {t.label}
            </span>
          ))}
        </div>

        {/* Hero screenshots: desktop in a browser frame + mobile overlapping */}
        <div className="relative mt-14 md:mt-16 max-w-5xl mx-auto">
          <div className="rounded-2xl border border-border bg-surface shadow-2xl shadow-[rgba(15,23,42,0.18)] overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-2.5 bg-bg border-b border-border">
              <span className="w-2.5 h-2.5 rounded-full bg-danger-light border border-danger" />
              <span className="w-2.5 h-2.5 rounded-full bg-accent-light border border-accent" />
              <span className="w-2.5 h-2.5 rounded-full bg-success-light border border-success" />
              <span className="ml-3 text-[11px] text-ink-3 font-mono truncate">
                sahyog — today's schedule
              </span>
            </div>
            <img
              src="/landing/dashboard-week.png"
              alt="Sahyog dashboard — week calendar view"
              className="w-full block"
              loading="eager"
            />
          </div>
          <div className="hidden md:block absolute -right-6 -bottom-10 w-[200px] rounded-[2rem] border-[6px] border-ink bg-ink shadow-2xl overflow-hidden">
            <img
              src="/landing/m-dashboard-day.png"
              alt="Sahyog on mobile — day view"
              className="w-full block rounded-[1.6rem]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
