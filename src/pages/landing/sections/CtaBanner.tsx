import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function CtaBanner() {
  return (
    <section className="max-w-6xl mx-auto px-5 pb-20 md:pb-24">
      <div
        className="rounded-3xl px-8 md:px-16 py-14 md:py-20 text-center"
        style={{
          background: 'linear-gradient(135deg, #0F766E 0%, #0D9488 55%, #14B8A6 100%)',
        }}
      >
        <h2 className="text-[28px] md:text-[40px] font-extrabold tracking-tight text-white leading-tight m-0">
          Give your front desk thirty seconds back, every booking.
        </h2>
        <p className="text-[15.5px] text-[rgba(255,255,255,0.9)] leading-relaxed max-w-xl mx-auto mt-4 mb-0">
          Set it up in an afternoon. Train your receptionist in fifteen minutes.
          Run it side-by-side with your register for a week — and see what changes.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-8">
          <Link
            to="/book-demo"
            className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-primary-dark bg-white hover:bg-primary-light px-7 py-3.5 rounded-xl transition-colors no-underline"
          >
            Book a demo <ArrowRight size={17} />
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-2 text-[15.5px] font-semibold text-white border border-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.1)] px-7 py-3.5 rounded-xl transition-colors no-underline"
          >
            Try the live demo
          </Link>
        </div>
      </div>
    </section>
  );
}
