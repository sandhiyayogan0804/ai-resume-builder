import { Expand, Minimize2 } from 'lucide-react';
import ZoomControls from './ZoomControls';
import PageNavigation from './PageNavigation';

/**
 * Reusable Live Preview Toolbar placed outside the resume document.
 * Combines ZoomControls, PageNavigation, and Full Screen / Exit Full Screen toggle.
 */
export default function PreviewToolbar({
  zoomState,
  previewMode,
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
  onSelectPage,
  isFullScreen,
  onToggleFullScreen,
}) {
  return (
    <div className="bg-[#E8D5A8]/85 border border-[#C9A86A] rounded-sm p-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
      <ZoomControls
        zoomPercentage={zoomState.zoomPercentage}
        fitMode={zoomState.fitMode}
        canZoomIn={zoomState.canZoomIn}
        canZoomOut={zoomState.canZoomOut}
        onZoomIn={zoomState.zoomIn}
        onZoomOut={zoomState.zoomOut}
        onSelectPercent={zoomState.setZoomPercent}
        onResetZoom={zoomState.resetZoom}
        onFitWidth={zoomState.enableFitWidth}
        onFitPage={zoomState.enableFitPage}
      />

      <div className="flex flex-wrap items-center gap-2">
        <PageNavigation
          previewMode={previewMode}
          currentPage={currentPage}
          totalPages={totalPages}
          onPreviousPage={onPreviousPage}
          onNextPage={onNextPage}
          onSelectPage={onSelectPage}
        />

        <button
          type="button"
          onClick={onToggleFullScreen}
          title={isFullScreen ? 'Exit Full Screen' : 'Open Full Screen Preview'}
          aria-label={isFullScreen ? 'Exit Full Screen' : 'Full Screen Preview'}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] border border-[#C9A86A]/70 text-xs font-semibold transition-colors cursor-pointer"
        >
          {isFullScreen ? (
            <>
              <Minimize2 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>Exit Full Screen</span>
            </>
          ) : (
            <>
              <Expand className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span className="hidden sm:inline">Full Screen</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
