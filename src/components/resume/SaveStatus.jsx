import { CheckCircle2, Loader2, AlertTriangle, Clock } from 'lucide-react';

/**
 * Displays real persistence state:
 * - Unsaved Changes
 * - Saving...
 * - Draft Saved (or Template Saved when configured)
 * - Unable to Save
 */
export default function SaveStatus({
  saveState,
  saveError,
  lastSavedAt,
  savedLabel = 'Draft Saved',
}) {
  if (saveState === 'saving') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8B0000]" aria-hidden="true" />
        <span>Saving...</span>
      </div>
    );
  }

  if (saveState === 'error') {
    return (
      <div
        role="alert"
        title={saveError || 'Unable to Save'}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FFF8E7] border border-[#8B0000] text-xs font-semibold text-[#8B0000]"
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Unable to Save</span>
      </div>
    );
  }

  if (saveState === 'unsaved') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#E8D5A8] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
      >
        <Clock className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        <span>Unsaved Changes</span>
      </div>
    );
  }

  if (saveState === 'saved') {
    return (
      <div
        role="status"
        aria-live="polite"
        title={
          lastSavedAt
            ? `Last saved at ${lastSavedAt.toLocaleTimeString()}`
            : 'Saved to Local Storage'
        }
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        <span>{savedLabel}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#E8D5A8] border border-[#C9A86A] text-xs font-medium text-[#1A1A1A]"
    >
      <Clock className="w-3.5 h-3.5 text-[#6B5B45]" aria-hidden="true" />
      <span>Unsaved Changes</span>
    </div>
  );
}
