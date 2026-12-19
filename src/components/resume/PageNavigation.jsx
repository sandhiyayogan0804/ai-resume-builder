import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Reusable page navigation bar for measured multi-page previews.
 * When previewMode === 'continuous', displays a clear continuous-mode indicator
 * instead of fabricated page numbers.
 */
export default function PageNavigation({
  previewMode,
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
  onSelectPage,
}) {
  if (previewMode === 'continuous') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-xs font-medium text-[#6B5B45]">
        <span>Continuous Preview Mode</span>
      </div>
    );
  }

  const safeTotal = Math.max(1, Number(totalPages) || 1);
  const safeCurrent = Math.min(safeTotal, Math.max(1, Number(currentPage) || 1));

  return (
    <div
      className="flex items-center gap-1.5"
      role="navigation"
      aria-label="Resume Page Navigation"
    >
      <button
        type="button"
        onClick={onPreviousPage}
        disabled={safeCurrent <= 1}
        title="Previous Page"
        aria-label="Previous Page"
        className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-1.5 px-2 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-xs font-medium text-[#1A1A1A]">
        <span>Page</span>
        <label htmlFor="preview-page-select" className="sr-only">
          Jump to Page
        </label>
        <select
          id="preview-page-select"
          value={safeCurrent}
          disabled={safeTotal <= 1}
          onChange={(e) => onSelectPage(Number(e.target.value))}
          aria-label="Select Page Number"
          className="bg-transparent font-bold text-[#8B0000] focus:outline-none cursor-pointer disabled:cursor-default"
        >
          {Array.from({ length: safeTotal }, (_, i) => i + 1).map((pageNum) => (
            <option key={pageNum} value={pageNum}>
              {pageNum}
            </option>
          ))}
        </select>
        <span>of {safeTotal}</span>
      </div>

      <button
        type="button"
        onClick={onNextPage}
        disabled={safeCurrent >= safeTotal}
        title="Next Page"
        aria-label="Next Page"
        className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
      </button>
    </div>
  );
}
