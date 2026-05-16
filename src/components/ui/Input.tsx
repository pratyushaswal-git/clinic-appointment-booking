import { clsx } from 'clsx';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  prefix?: ReactNode;
  suffix?: ReactNode;
  mono?: boolean;
}

export function Input({ prefix, suffix, mono, className, ...rest }: Props) {
  return (
    <div className="flex items-center rounded-lg border border-border bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light transition-all">
      {prefix && <span className="pl-3 text-ink-3 inline-flex">{prefix}</span>}
      <input
        {...rest}
        className={clsx(
          'flex-1 h-10 px-3 bg-transparent border-none outline-none text-sm text-ink',
          mono && 'font-mono',
          className
        )}
      />
      {suffix && <span className="pr-3 text-ink-3 text-xs">{suffix}</span>}
    </div>
  );
}
