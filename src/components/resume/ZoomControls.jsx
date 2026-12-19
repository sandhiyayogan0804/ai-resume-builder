import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize,
  MoveHorizontal,
} from 'lucide-react';
import { ZOOM_PRESETS } from '../../hooks/usePreviewZoom';

/**
 * Reusable zoom control bar (50%–200%, 10% step +/-, Fit Width, Fit Page, Reset).
 * Uses the Vintage Luxury colour theme and accessible ARIA labels.
 */
export default function ZoomControls({
  zoomPercentage,
  fitMode,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onSelectPercent,
  onResetZoom,
  onFitWidth,
  onFitPage,
}) {
  const selectValue =
    fitMode === 'manual' && ZOOM_PRESETS.some((p) => Math.round(p * 100) === zoomPercentage)
      ? String(zoomPercentage)
      : 'custom';

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label="Document Zoom Controls"
    >
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        title="Zoom Out (-10%)"
        aria-label="Zoom Out"
        className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ZoomOut className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
      </button>

      <label htmlFor="preview-zoom-select" className="sr-only">
        Zoom Percentage
      </label>
      <select
        id="preview-zoom-select"
        value={selectValue}
        onChange={(e) => {
          if (e.target.value !== 'custom') {
            onSelectPercent(Number(e.target.value));
          }
        }}
        title="Select Zoom Level"
        aria-label="Zoom Percentage"
        className="h-8 px-2 text-xs font-semibold rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] focus:outline-none focus:border-[#8B0000] cursor-pointer"
      >
        {selectValue === 'custom' && (
          <option value="custom">
            {zoomPercentage}%
            {fitMode === 'fit-width'
              ? ' (Fit Width)'
              : fitMode === 'fit-page'
                ? ' (Fit Page)'
                : ''}
          </option>
        )}
        {ZOOM_PRESETS.map((preset) => {
          const pct = Math.round(preset * 100);
          return (
            <option key={pct} value={String(pct)}>
              {pct}%
            </option>
          );
        })}
      </select>

      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        title="Zoom In (+10%)"
        aria-label="Zoom In"
        className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ZoomIn className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onFitWidth}
        title="Fit Document to Container Width"
        aria-pressed={fitMode === 'fit-width'}
        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border text-xs font-medium transition-colors cursor-pointer ${
          fitMode === 'fit-width'
            ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
            : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
        }`}
      >
        <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Fit Width</span>
      </button>

      <button
        type="button"
        onClick={onFitPage}
        title="Fit Whole Page"
        aria-pressed={fitMode === 'fit-page'}
        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border text-xs font-medium transition-colors cursor-pointer ${
          fitMode === 'fit-page'
            ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
            : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
        }`}
      >
        <Maximize className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Fit Page</span>
      </button>

      <button
        type="button"
        onClick={onResetZoom}
        disabled={fitMode === 'manual' && zoomPercentage === 100}
        title="Reset Zoom to 100%"
        aria-label="Reset Zoom to 100%"
        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-medium text-[#1A1A1A] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
        <span className="hidden md:inline">100%</span>
      </button>
    </div>
  );
}
