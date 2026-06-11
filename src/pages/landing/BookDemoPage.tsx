import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { LandingHeader } from './sections/LandingHeader';
import { LandingFooter } from './sections/LandingFooter';
import { useSeo } from './useSeo';

interface FormState {
  name: string;
  clinic: string;
  phone: string;
  email: string;
  preferredTime: string;
  message: string;
  company: string; // honeypot — real users never fill this
}

const EMPTY: FormState = {
  name: '',
  clinic: '',
  phone: '',
  email: '',
  preferredTime: '',
  message: '',
  company: '',
};

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function BookDemoPage() {
  useSeo(
    'Book a demo — Sahyog',
    'Schedule a live walk-through of Sahyog on your clinic PC or phone. We set up working hours, slot duration, and branding for you.'
  );

  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<Status>('idle');

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  function validate(): boolean {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) next.phone = 'Please enter a valid phone number.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'That email doesn’t look right.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  const inputCls = (key: keyof FormState) =>
    `w-full rounded-xl border bg-surface px-4 py-3 text-[14.5px] text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-primary ${
      errors[key] ? 'border-danger' : 'border-border-strong'
    }`;

  return (
    <div className="force-light min-h-screen bg-bg text-ink">
      <LandingHeader />
      <main className="max-w-2xl mx-auto px-5 py-14 md:py-20">
        <div className="text-center mb-10">
          <span className="text-[12.5px] font-bold tracking-wide uppercase text-primary-dark">
            Book a demo
          </span>
          <h1 className="text-[30px] md:text-[40px] font-extrabold tracking-tight text-ink leading-tight mt-3 m-0">
            See Sahyog on your own clinic's PC or phone.
          </h1>
          <p className="text-[15px] text-ink-2 leading-relaxed mt-4 mb-0 max-w-lg mx-auto">
            Tell us a little about your clinic and when to reach you — we'll
            schedule a live walk-through and set up working hours and branding
            for you.
          </p>
        </div>

        {status === 'sent' ? (
          <div className="rounded-2xl border border-success bg-success-light px-8 py-12 text-center">
            <CheckCircle2 size={44} className="text-success mx-auto" />
            <h2 className="text-[22px] font-bold text-ink mt-4 m-0">Request received!</h2>
            <p className="text-[14.5px] text-ink-2 mt-2 mb-0">
              Thanks, {form.name.split(' ')[0]} — we'll get back to you within a
              working day to fix a time.
            </p>
            <Link
              to="/"
              className="inline-block mt-6 text-[14px] font-semibold text-primary-dark no-underline"
            >
              ← Back to home
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-1.5">
                  Your name <span className="text-danger">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={set('name')}
                  placeholder="Dr. A. Mehta"
                  className={inputCls('name')}
                />
                {errors.name && <p className="text-[12.5px] text-danger mt-1.5 mb-0">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-1.5">Clinic name</label>
                <input
                  value={form.clinic}
                  onChange={set('clinic')}
                  placeholder="Sahyog Clinic"
                  className={inputCls('clinic')}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-1.5">
                  Phone <span className="text-danger">*</span>
                </label>
                <input
                  value={form.phone}
                  onChange={set('phone')}
                  inputMode="tel"
                  placeholder="98XXXXXXXX"
                  className={inputCls('phone')}
                />
                {errors.phone && <p className="text-[12.5px] text-danger mt-1.5 mb-0">{errors.phone}</p>}
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-ink mb-1.5">Email</label>
                <input
                  value={form.email}
                  onChange={set('email')}
                  inputMode="email"
                  placeholder="you@example.com"
                  className={inputCls('email')}
                />
                {errors.email && <p className="text-[12.5px] text-danger mt-1.5 mb-0">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink mb-1.5">
                Preferred time to call
              </label>
              <input
                value={form.preferredTime}
                onChange={set('preferredTime')}
                placeholder="e.g. weekday afternoons, after 2 PM"
                className={inputCls('preferredTime')}
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink mb-1.5">Message</label>
              <textarea
                value={form.message}
                onChange={set('message')}
                rows={4}
                placeholder="Tell us about your clinic — how many doctors, current booking process, anything specific you'd like to see…"
                className={inputCls('message') + ' resize-y'}
              />
            </div>

            {/* Honeypot — hidden from real users, bots tend to fill it */}
            <input
              value={form.company}
              onChange={set('company')}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute opacity-0 pointer-events-none h-0 w-0"
              placeholder="Company"
            />

            {status === 'error' && (
              <div className="flex items-start gap-3 rounded-xl border border-accent bg-accent-light px-4 py-3.5">
                <AlertTriangle size={18} className="text-accent shrink-0 mt-0.5" />
                <p className="text-[13.5px] text-ink-2 m-0">
                  Couldn't send the form right now. Please call / WhatsApp{' '}
                  <a href="tel:+91XXXXXXXXXX" className="font-semibold text-ink">
                    +91 XXXXX XXXXX
                  </a>{' '}
                  or email{' '}
                  <a href="mailto:pratyush.aswal@gmail.com" className="font-semibold text-ink">
                    pratyush.aswal@gmail.com
                  </a>{' '}
                  — we'll respond just as fast.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex items-center justify-center gap-2 text-[15.5px] font-semibold text-white bg-primary hover:bg-primary-dark disabled:opacity-60 px-7 py-3.5 rounded-xl transition-colors"
            >
              {status === 'sending' ? 'Sending…' : (
                <>
                  Request a demo <Send size={16} />
                </>
              )}
            </button>
            <p className="text-[12.5px] text-ink-3 text-center m-0">
              We'll only use these details to respond to your enquiry — see our{' '}
              <Link to="/privacy" className="text-primary no-underline">Privacy Policy</Link>.
            </p>
          </form>
        )}
      </main>
      <LandingFooter />
    </div>
  );
}
