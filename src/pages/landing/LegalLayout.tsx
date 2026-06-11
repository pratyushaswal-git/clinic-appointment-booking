import type { ReactNode } from 'react';
import { LandingHeader } from './sections/LandingHeader';
import { LandingFooter } from './sections/LandingFooter';

interface LegalLayoutProps {
  title: string;
  lastUpdated: string; // e.g. "12 June 2026"
  children: ReactNode;
}

/**
 * Shared shell for Terms / Privacy pages: landing header + footer with a
 * readable prose column in between. Section styling is handled here so the
 * page files stay plain semantic HTML.
 */
export function LegalLayout({ title, lastUpdated, children }: LegalLayoutProps) {
  return (
    <div className="force-light min-h-screen bg-bg text-ink">
      <LandingHeader />
      <main className="max-w-3xl mx-auto px-5 py-14 md:py-20">
        <h1 className="text-[32px] md:text-[40px] font-extrabold tracking-tight text-ink m-0">
          {title}
        </h1>
        <p className="text-[13.5px] text-ink-3 mt-3 mb-0">Last updated: {lastUpdated}</p>
        <div
          className="mt-10 text-[15px] leading-relaxed text-ink-2
            [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:text-ink [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:tracking-tight
            [&_p]:my-3
            [&_ul]:my-3 [&_ul]:pl-5 [&_li]:my-1.5
            [&_strong]:text-ink
            [&_a]:text-primary"
        >
          {children}
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
