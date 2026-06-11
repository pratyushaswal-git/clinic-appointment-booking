import { Code2, ExternalLink } from 'lucide-react';

const PORTFOLIO_URL = 'https://pratyush-software-portfolio.vercel.app/';

export function HireMeCard() {
  return (
    <section className="max-w-6xl mx-auto px-5 pb-20">
      <div className="rounded-2xl border border-border bg-surface px-7 md:px-10 py-8 md:py-10 flex flex-col md:flex-row items-start md:items-center gap-6">
        <span className="w-14 h-14 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center shrink-0">
          <Code2 size={26} />
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-[20px] md:text-[22px] font-bold tracking-tight text-ink m-0">
            Need custom software built for your business?
          </h3>
          <p className="text-[14.5px] text-ink-2 leading-relaxed mt-2 mb-0 max-w-2xl">
            Sahyog was designed and built end-to-end by Pratyush Aswal — from
            product design to offline-first engineering. If you have an idea
            for a web app, a dashboard, or an internal tool, let's talk.
          </p>
        </div>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white bg-ink hover:bg-ink-2 px-6 py-3 rounded-xl transition-colors no-underline shrink-0"
        >
          View portfolio <ExternalLink size={15} />
        </a>
      </div>
    </section>
  );
}
