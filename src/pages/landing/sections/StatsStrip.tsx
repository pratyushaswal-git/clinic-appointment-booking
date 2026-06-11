const STATS = [
  { big: '<30s', label: 'to book an appointment' },
  { big: '100%', label: 'functional offline' },
  { big: '0', label: 'installs or licenses needed' },
  { big: '1 tap', label: 'to update visit status' },
];

export function StatsStrip() {
  return (
    <section className="border-y border-border bg-surface mt-16 md:mt-24">
      <div className="max-w-6xl mx-auto px-5 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-[30px] md:text-[36px] font-extrabold text-primary tracking-tight">
              {s.big}
            </div>
            <div className="text-[13px] text-ink-2 font-medium mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
