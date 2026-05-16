import { STATUS_META } from '@/constants';
import type { AppointmentStatus } from '@/types';

interface Props {
  status: AppointmentStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: Props) {
  const m = STATUS_META[status];
  if (!m) return null;
  const small = size === 'sm';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full font-semibold leading-tight whitespace-nowrap"
      style={{
        background: m.bg,
        color: m.color,
        padding: small ? '2px 7px' : '3px 9px',
        fontSize: small ? 10.5 : 11.5,
      }}
    >
      <span
        className="inline-block w-[5px] h-[5px] rounded-full"
        style={{ background: m.color }}
      />
      {m.label}
    </span>
  );
}
