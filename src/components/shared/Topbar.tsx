import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: ReactNode;
  right?: ReactNode;
}

export function Topbar({ title, subtitle, right }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-7 py-4 border-b border-border bg-surface flex-wrap">
      <div className="flex-1 basis-[220px] min-w-0">
        <h1 className="m-0 text-[21px] font-bold text-ink tracking-tight truncate">{title}</h1>
        {subtitle && <div className="mt-0.5 text-[13px] text-ink-2 truncate">{subtitle}</div>}
      </div>
      {right && <div className="flex items-center gap-2.5 shrink-0 flex-wrap justify-end">{right}</div>}
    </div>
  );
}
