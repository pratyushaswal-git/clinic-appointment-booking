import type { ReactNode } from 'react';

interface Props {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: 'sm' | 'md';
}

export function EmptyState({ icon, title, description, action, size = 'md' }: Props) {
  const pad = size === 'sm' ? 'py-8 px-6' : 'py-12 px-6';
  const iconBox = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12';
  return (
    <div className={`flex flex-col items-center justify-center text-center ${pad}`}>
      {icon && (
        <div
          className={`${iconBox} rounded-full flex items-center justify-center mb-3`}
          style={{ background: 'var(--c-primary-tint)', color: 'var(--c-primary-dark)' }}
        >
          {icon}
        </div>
      )}
      <div className="text-[14px] font-bold text-ink">{title}</div>
      {description && (
        <div className="text-[12.5px] text-ink-3 mt-1.5 max-w-[320px] leading-relaxed">
          {description}
        </div>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
