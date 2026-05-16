export function SyncIndicator() {
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-primary-tint text-primary-dark text-[11px] font-semibold">
      <span
        className="w-1.5 h-1.5 rounded-full bg-success"
        style={{ boxShadow: '0 0 0 3px rgba(16,185,129,0.18)' }}
      />
      Synced
    </div>
  );
}

export function SyncRow() {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-bg text-[11.5px] text-ink-2 mb-2">
      <span
        className="w-1.5 h-1.5 rounded-full bg-success"
        style={{ boxShadow: '0 0 0 3px rgba(16,185,129,0.18)' }}
      />
      Synced · just now
    </div>
  );
}
