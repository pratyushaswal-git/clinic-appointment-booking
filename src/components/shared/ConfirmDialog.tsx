import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useUI } from '@/store/ui';

export function ConfirmDialog() {
  const opts = useUI((s) => s.confirm);
  const close = useUI((s) => s.closeConfirm);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setReason('');
    setBusy(false);
  }, [opts]);

  if (!opts) return null;

  async function go() {
    if (busy || !opts) return;
    setBusy(true);
    try {
      await opts.onConfirm(opts.withReason ? reason.trim() : undefined);
      close();
    } finally {
      setBusy(false);
    }
  }

  const danger = !!opts.danger;

  return (
    <>
      <div
        onClick={close}
        className="fixed inset-0 z-[60]"
        style={{ background: 'var(--c-scrim-strong)', backdropFilter: 'blur(2px)' }}
      />
      <div className="fixed top-1/2 left-1/2 z-[61] w-[92%] max-w-[420px] -translate-x-1/2 -translate-y-1/2 bg-surface rounded-2xl shadow-2xl border border-border overflow-hidden animate-slide-up">
        <div className="px-5 pt-5 pb-4 flex gap-3.5">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: danger ? 'var(--c-danger-light)' : 'var(--c-primary-light)',
              color: danger ? 'var(--c-danger)' : 'var(--c-primary-dark)',
            }}
          >
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-bold text-ink">{opts.title}</div>
            {opts.message && (
              <div className="text-[13px] text-ink-2 mt-1 leading-relaxed">{opts.message}</div>
            )}

            {opts.withReason && (
              <div className="mt-3.5">
                <div className="text-[11.5px] font-semibold text-ink-2 mb-1.5">
                  {opts.reasonLabel ?? 'Reason'}
                  <span className="text-ink-3 font-normal"> · optional</span>
                </div>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={opts.reasonPlaceholder ?? 'Add a note (optional)'}
                  autoFocus
                  className="w-full min-h-[72px] px-3 py-2 border border-border rounded-lg text-[13px] text-ink resize-y outline-none bg-surface focus:border-primary"
                  style={{ fontFamily: 'inherit' }}
                />
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border bg-bg">
          <Button variant="secondary" size="sm" onClick={close} disabled={busy}>
            {opts.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={go}
            disabled={busy}
            style={
              danger
                ? { background: 'var(--c-danger)', borderColor: 'var(--c-danger)' }
                : undefined
            }
          >
            {opts.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      </div>
    </>
  );
}
