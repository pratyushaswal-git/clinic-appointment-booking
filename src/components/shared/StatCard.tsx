interface Props {
  label: string;
  value: number | string;
  accent?: string;
  sub?: string;
}

export function StatCard({ label, value, accent, sub }: Props) {
  return (
    <div className="flex-1 min-w-0 bg-surface border border-border rounded-xl px-4 py-3.5">
      <div className="text-[11.5px] uppercase tracking-wide font-semibold text-ink-3">{label}</div>
      <div className="flex items-baseline gap-2 mt-1">
        <div
          className="font-mono font-semibold text-[26px] tracking-tight"
          style={{ color: accent ?? 'var(--c-text)' }}
        >
          {value}
        </div>
        {sub && <div className="text-xs text-ink-3">{sub}</div>}
      </div>
    </div>
  );
}
