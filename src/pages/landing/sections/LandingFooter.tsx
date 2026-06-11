import { Link } from 'react-router-dom';
import { BrandMark } from './LandingHeader';

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-6xl mx-auto px-5 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandMark />
          <p className="text-[13.5px] text-ink-2 leading-relaxed mt-4 mb-0 max-w-xs">
            Fast, friendly clinic appointment management — offline-first,
            mobile-ready, built for Indian clinics.
          </p>
        </div>
        <div>
          <div className="text-[12px] font-bold uppercase tracking-wide text-ink-3 mb-3.5">
            Product
          </div>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5 text-[13.5px]">
            <li><a href="/#features" className="text-ink-2 hover:text-primary no-underline">Features</a></li>
            <li><a href="/#mobile" className="text-ink-2 hover:text-primary no-underline">Mobile &amp; PWA</a></li>
            <li><a href="/#faq" className="text-ink-2 hover:text-primary no-underline">FAQ</a></li>
            <li><Link to="/app" className="text-ink-2 hover:text-primary no-underline">Live demo</Link></li>
            <li><Link to="/book-demo" className="text-ink-2 hover:text-primary no-underline">Book a demo</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-[12px] font-bold uppercase tracking-wide text-ink-3 mb-3.5">
            Legal &amp; contact
          </div>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5 text-[13.5px]">
            <li><Link to="/terms" className="text-ink-2 hover:text-primary no-underline">Terms &amp; Conditions</Link></li>
            <li><Link to="/privacy" className="text-ink-2 hover:text-primary no-underline">Privacy Policy</Link></li>
            <li>
              <a href="mailto:pratyush.aswal@gmail.com" className="text-ink-2 hover:text-primary no-underline">
                pratyush.aswal@gmail.com
              </a>
            </li>
            <li>
              <a href="tel:+91XXXXXXXXXX" className="text-ink-2 hover:text-primary no-underline">
                +91 XXXXX XXXXX
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="max-w-6xl mx-auto px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-ink-3">
          <span>© {new Date().getFullYear()} Pratyush Aswal. All rights reserved.</span>
          <span>Made in India 🇮🇳</span>
        </div>
      </div>
    </footer>
  );
}
