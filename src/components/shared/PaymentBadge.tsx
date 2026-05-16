import type { PaymentStatus } from '@/types';

interface Props {
  status: PaymentStatus;
  size?: 'sm' | 'md';
}

export function PaymentBadge({ status, size = 'md' }: Props) {
  const paid = status === 'paid';
  const small = size === 'sm';
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full font-semibold leading-tight"
      style={{
        background: paid ? 'var(--c-success-light)' : 'var(--c-accent-light)',
        color: paid ? '#047857' : '#92400E',
        padding: small ? '2px 7px' : '3px 9px',
        fontSize: small ? 10.5 : 11.5,
      }}
    >
      {paid ? '₹ Paid' : '₹ Unpaid'}
    </span>
  );
}
