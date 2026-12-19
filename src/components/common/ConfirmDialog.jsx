import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Reusable accessible confirmation modal supporting Escape key and focus management.
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  details,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#8B0000] px-6 py-4 flex items-center justify-between border-b border-[#C9A86A]">
          <h2
            id="confirm-dialog-title"
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#FFF8E7]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="text-[#C9A86A] hover:text-[#FFF8E7] p-1 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          <p
            id="confirm-dialog-message"
            className="text-sm text-[#1A1A1A] leading-relaxed mb-2"
          >
            {message}
          </p>
          {details && (
            <p className="text-xs text-[#6B5B45] leading-relaxed mb-6">
              {details}
            </p>
          )}
          {!details && <div className="mb-4" />}

          <div className="flex justify-end gap-3">
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] cursor-pointer"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
