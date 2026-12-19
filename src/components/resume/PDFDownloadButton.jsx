import { Download, Printer, Loader2 } from 'lucide-react';

/**
 * Primary Download PDF & Secondary Print / Save as PDF action buttons.
 */
export default function PDFDownloadButton({
  canExport,
  isGenerating,
  isTemplateSupported,
  hasIncompleteWarnings,
  onDownloadPdf,
  onPrintResume,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <button
        type="button"
        disabled={!canExport || isGenerating || !isTemplateSupported}
        onClick={onDownloadPdf}
        className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm border border-[#C9A86A] shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#C9A86A]" aria-hidden="true" />
            <span>Generating PDF...</span>
          </>
        ) : (
          <>
            <Download className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>
              {hasIncompleteWarnings ? 'Download Draft PDF' : 'Download PDF'}
            </span>
          </>
        )}
      </button>

      <button
        type="button"
        disabled={!canExport || isGenerating}
        onClick={onPrintResume}
        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm border-2 border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Printer className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
        <span>Print / Save as PDF</span>
      </button>
    </div>
  );
}
