import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Stethoscope } from 'lucide-react';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#mobile', label: 'Mobile' },
  { href: '/#faq', label: 'FAQ' },
];

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 no-underline ${className}`}>
      <span className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">
        <Stethoscope size={19} />
      </span>
      <span className="text-[19px] font-extrabold tracking-tight text-ink">Sahyog</span>
    </Link>
  );
}

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-[rgba(250,251,252,0.85)] backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        <BrandMark />

        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[14px] font-medium text-ink-2 hover:text-ink transition-colors no-underline"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/app"
            className="text-[14px] font-semibold text-primary-dark hover:text-primary px-4 py-2 rounded-lg hover:bg-primary-tint transition-colors no-underline"
          >
            Try the app
          </Link>
          <Link
            to="/book-demo"
            className="text-[14px] font-semibold text-white bg-primary hover:bg-primary-dark px-4 py-2 rounded-lg transition-colors no-underline"
          >
            Book a demo
          </Link>
        </div>

        <button
          className="md:hidden p-2 text-ink-2"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-surface px-5 py-4 flex flex-col gap-1">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="py-2.5 text-[15px] font-medium text-ink-2 no-underline"
            >
              {l.label}
            </a>
          ))}
          <div className="flex gap-3 pt-3">
            <button
              onClick={() => navigate('/app')}
              className="flex-1 text-[14px] font-semibold text-primary-dark border border-primary rounded-lg py-2.5"
            >
              Try the app
            </button>
            <button
              onClick={() => navigate('/book-demo')}
              className="flex-1 text-[14px] font-semibold text-white bg-primary rounded-lg py-2.5"
            >
              Book a demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
