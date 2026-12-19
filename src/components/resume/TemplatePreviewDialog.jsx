import { useEffect, useRef } from 'react';
import { X, Check, Info } from 'lucide-react';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';

/**
 * Accessible full-scale modal preview dialog for inspecting a template before applying.
 * Closing without applying preserves the user's currently saved template.
 */
export default function TemplatePreviewDialog({
  open,
  template,
  resume,
  isSampleData = false,
  onApply,
  onClose,
  applyLabel = 'Apply Template',
}) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || !template) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpl-preview-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#8B0000] px-5 py-4 flex items-center justify-between gap-4 border-b border-[#C9A86A]">
          <div className="min-w-0">
            <h2
              id="tpl-preview-dialog-title"
              className="font-[family-name:var(--font-heading)] text-lg sm:text-xl font-bold text-[#FFF8E7] truncate"
            >
              Preview: {template.name}
            </h2>
            <p className="text-xs text-[#E8D5A8] mt-0.5">
              {isSampleData
                ? 'Displaying clearly labeled fictional sample resume data.'
                : 'Displaying your actual saved resume data in this layout.'}
            </p>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close template preview"
            className="text-[#C9A86A] hover:text-[#FFF8E7] p-1.5 rounded-sm cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Restriction Disclosure if applicable */}
        {template.restrictionsNote && (
          <div className="bg-[#E8D5A8]/65 px-5 py-2.5 border-b border-[#C9A86A] text-xs text-[#1A1A1A] flex items-start gap-2">
            <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{template.restrictionsNote}</span>
          </div>
        )}

        {/* Scrollable Pure White A4 Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#E8D5A8]/30 flex justify-center">
          <div className="w-full max-w-[210mm]">
            <ResumeTemplateRenderer
              resume={resume}
              templateId={template.id}
              compact={false}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-[#FFF8E7] px-5 py-3.5 border-t border-[#C9A86A] flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(template);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 cursor-pointer"
          >
            <Check className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>{applyLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
