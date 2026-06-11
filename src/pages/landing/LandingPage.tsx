import { LandingHeader } from './sections/LandingHeader';
import { Hero } from './sections/Hero';
import { StatsStrip } from './sections/StatsStrip';
import { Features } from './sections/Features';
import { MobileShowcase } from './sections/MobileShowcase';
import { DarkModeShowcase } from './sections/DarkModeShowcase';
import { Faq } from './sections/Faq';
import { CtaBanner } from './sections/CtaBanner';
import { HireMeCard } from './sections/HireMeCard';
import { LandingFooter } from './sections/LandingFooter';
import { useSeo } from './useSeo';

export default function LandingPage() {
  useSeo(
    'Sahyog — Clinic appointment management, built for Indian clinics',
    'Fast, friendly clinic appointment and patient management. Book a visit in under 30 seconds, works offline, installs on any phone. Built for single-doctor Indian clinics.'
  );

  return (
    <div className="force-light min-h-screen bg-bg text-ink scroll-smooth">
      <LandingHeader />
      <main>
        <Hero />
        <StatsStrip />
        <Features />
        <MobileShowcase />
        <DarkModeShowcase />
        <Faq />
        <CtaBanner />
        <HireMeCard />
      </main>
      <LandingFooter />
    </div>
  );
}
