import { X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Close',
  onConfirm,
  onCancel,
  secondaryLabel,
  onSecondary,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rjsp-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-[#20242a] border border-white/[0.1] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
          <h2 id="rjsp-modal-title" className="text-base font-semibold text-[#f1f5f9]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#8b95a5] hover:text-white hover:bg-white/[0.08] btn-press"
            aria-label="Close dialog"
          >
            <X size={15} />
          </button>
        </div>
        <div className="px-5 pb-5 text-sm leading-relaxed text-[#a1aab7] whitespace-pre-line">
          {description}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 bg-[#1b1e23] border-t border-white/[0.06]">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border border-white/[0.07] btn-press"
          >
            {cancelLabel}
          </button>
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#2a3039] hover:bg-[#323944] text-[#e2e8f0] border border-white/[0.1] btn-press"
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-medium rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white btn-press"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
