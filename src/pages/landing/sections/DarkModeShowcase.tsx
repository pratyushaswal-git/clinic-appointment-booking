import { Moon } from 'lucide-react';

export function DarkModeShowcase() {
  return (
    <section className="max-w-6xl mx-auto px-5 py-20 md:py-28">
      <div className="rounded-3xl overflow-hidden border border-[#1F2A3C] bg-[#0B1220] px-6 md:px-12 pt-12 pb-0">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 text-[12.5px] font-bold tracking-wide uppercase text-[#2DD4BF]">
            <Moon size={14} /> Dark mode included
          </span>
          <h2 className="text-[28px] md:text-[36px] font-extrabold tracking-tight text-[#E5EAF2] leading-tight mt-3 m-0">
            Easy on the eyes — early morning and late evening.
          </h2>
          <p className="text-[15px] text-[#94A3B8] leading-relaxed mt-4 mb-0">
            A carefully tuned dark theme alongside the warm light default.
            Toggle once and Sahyog remembers your choice — every surface, badge,
            and calendar tint individually adjusted.
          </p>
        </div>

        <div className="flex items-end justify-center gap-6 max-w-4xl mx-auto">
          <div className="flex-1 min-w-0 rounded-t-xl border border-b-0 border-[#1F2A3C] shadow-2xl overflow-hidden">
            <img
              src="/landing/dashboard-dark.png"
              alt="Sahyog dashboard in dark mode"
              className="w-full block"
              loading="lazy"
            />
          </div>
          <div className="hidden md:block w-[180px] shrink-0 rounded-t-[1.8rem] border-[6px] border-b-0 border-[#1F2A3C] shadow-2xl overflow-hidden">
            <img
              src="/landing/m-dashboard-dark.png"
              alt="Sahyog mobile in dark mode"
              className="w-full block"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
