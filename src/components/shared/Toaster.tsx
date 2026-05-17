import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useDismissToast, useToasts, type ToastVariant } from '@/store/toast';

const VARIANT_STYLE: Record<ToastVariant, { icon: React.ReactNode; bg: string; border: string; iconColor: string }> = {
  success: {
    icon: <CheckCircle2 size={18} />,
    bg: 'var(--c-surface)',
    border: 'var(--c-success)',
    iconColor: 'var(--c-success)',
  },
  error: {
    icon: <XCircle size={18} />,
    bg: 'var(--c-surface)',
    border: 'var(--c-danger)',
    iconColor: 'var(--c-danger)',
  },
  info: {
    icon: <Info size={18} />,
    bg: 'var(--c-surface)',
    border: 'var(--c-primary)',
    iconColor: 'var(--c-primary-dark)',
  },
};

export function Toaster() {
  const toasts = useToasts();
  const dismiss = useDismissToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[70] flex flex-col gap-2 max-w-[calc(100vw-2rem)] w-[340px] pointer-events-none">
      {toasts.map((t) => {
        const s = VARIANT_STYLE[t.variant];
        return (
          <div
            key={t.id}
            className="pointer-events-auto rounded-xl shadow-lg overflow-hidden animate-slide-right"
            style={{
              background: s.bg,
              border: '1px solid var(--c-border)',
              borderLeft: `3px solid ${s.border}`,
            }}
          >
            <div className="flex items-start gap-3 px-3.5 py-3">
              <span className="shrink-0 mt-0.5" style={{ color: s.iconColor }}>
                {s.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[13.5px] font-semibold text-ink leading-tight">{t.title}</div>
                {t.description && (
                  <div className="text-[12px] text-ink-2 mt-1 leading-snug">{t.description}</div>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="p-1 -mr-1 -mt-1 rounded text-ink-3 hover:bg-bg cursor-pointer shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
