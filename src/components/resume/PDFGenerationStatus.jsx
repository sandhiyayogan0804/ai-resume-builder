import { Loader2, CheckCircle2, AlertCircle, Info, RefreshCw, Printer } from 'lucide-react';

const STATUS_BADGE = {
  ready: { label: 'Ready to Download', cls: 'bg-[#FFF8E7] text-[#6B5B45] border-[#C9A86A]' },
  validating: { label: 'Validating Resume', cls: 'bg-[#E8D5A8] text-[#1A1A1A] border-[#C9A86A]' },
  generating: { label: 'Generating PDF', cls: 'bg-[#E8D5A8] text-[#1A1A1A] border-[#8B0000]' },
  pdf_ready: { label: 'PDF Ready', cls: 'bg-[#FFF8E7] text-[#8B0000] border-[#8B0000]' },
  download_initiated: { label: 'Download Initiated', cls: 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]' },
  error: { label: 'Unable to Generate PDF', cls: 'bg-[#8B0000]/15 text-[#8B0000] border-[#8B0000]' },
};

/**
 * Displays accurate PDF generation states without fake percentages or claims
 * about guaranteed device saving.
 */
export default function PDFGenerationStatus({
  status,
  statusDetail,
  errorMessage,
  limitationWarnings = [],
  storageWarning,
  isGenerating,
  onRetry,
  onPrint,
}) {
  const badge = STATUS_BADGE[status] || STATUS_BADGE.ready;

  return (
    <div className="space-y-2.5" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#6B5B45]">
          PDF Export Status:
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-sm border ${badge.cls}`}
        >
          {isGenerating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : status === 'download_initiated' || status === 'pdf_ready' ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : status === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
          ) : null}
          <span>{badge.label}</span>
        </span>
      </div>

      {statusDetail && status !== 'error' && (
        <p className="text-xs text-[#1A1A1A] bg-[#E8D5A8]/55 border border-[#C9A86A] rounded-sm p-3">
          {statusDetail}{' '}
          {status === 'download_initiated' && (
            <span className="text-[#6B5B45]">
              Check your browser&apos;s downloads bar/folder to confirm file saving.
            </span>
          )}
        </p>
      )}

      {storageWarning && (
        <div
          role="alert"
          className="p-3 rounded-sm border border-[#8B0000]/60 bg-[#E8D5A8]/65 text-xs text-[#8B0000]"
        >
          {storageWarning}
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div
          role="alert"
          className="p-3.5 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] space-y-2.5"
        >
          <p className="font-semibold">{errorMessage}</p>
          <div className="flex flex-wrap gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
                <span>Retry PDF Export</span>
              </button>
            )}
            {onPrint && (
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                <span>Print / Save as PDF</span>
              </button>
            )}
          </div>
        </div>
      )}

      {limitationWarnings.length > 0 && (
        <div className="p-3 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] space-y-1.5 text-xs text-[#6B5B45]">
          {limitationWarnings.map((note, idx) => (
            <p key={idx} className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{note}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
