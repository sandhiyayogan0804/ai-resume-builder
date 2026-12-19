import { useEffect, useRef } from 'react';
import { X, Info } from 'lucide-react';
import { usePreviewZoom } from '../../hooks/usePreviewZoom';
import PreviewToolbar from './PreviewToolbar';
import ResumePage from './ResumePage';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';

/**
 * Accessible Full-Screen Resume Preview viewer.
 * Attempts native browser Fullscreen API when supported and always provides an
 * accessible full-viewport dialog fallback without discarding unsaved resume edits.
 */
export default function FullScreenPreview({
  open,
  onClose,
  resumeData,
  templateMeta,
  spec,
  previewMode,
  pages,
  totalPages,
  currentPage,
  onSelectPage,
  initialFitMode = 'fit-page',
}) {
  const containerRef = useRef(null);
  const exitBtnRef = useRef(null);
  const viewportScrollRef = useRef(null);
  const pageNodeRefs = useRef({});

  const zoomState = usePreviewZoom({ initialFitMode });

  useEffect(() => {
    if (!open) return undefined;

    exitBtnRef.current?.focus();

    const host = containerRef.current;
    if (host && typeof host.requestFullscreen === 'function') {
      try {
        const res = host.requestFullscreen();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        // Fallback to accessible full-viewport overlay silently
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    const handleFullscreenChange = () => {
      if (
        typeof document !== 'undefined' &&
        !document.fullscreenElement &&
        open
      ) {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (
        typeof document !== 'undefined' &&
        document.fullscreenElement &&
        typeof document.exitFullscreen === 'function'
      ) {
        try {
          const exitRes = document.exitFullscreen();
          if (exitRes && typeof exitRes.catch === 'function') {
            exitRes.catch(() => {});
          }
        } catch {
          // Ignore fullscreen cleanup errors
        }
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const setViewportRefs = (node) => {
    viewportScrollRef.current = node;
    zoomState.viewportRef.current = node;
  };

  const scrollToPage = (targetPage) => {
    onSelectPage?.(targetPage);
    const pageEl = pageNodeRefs.current[targetPage];
    if (pageEl && typeof pageEl.scrollIntoView === 'function') {
      pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Full Screen Preview - ${templateMeta.name}`}
      className="fixed inset-0 z-50 bg-[#FFF8E7] flex flex-col"
    >
      {/* Vintage Luxury Fullscreen Header */}
      <header className="bg-[#8B0000] border-b-2 border-[#C9A86A] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A86A]">
            Full Screen Document Viewer &bull; {templateMeta.name}
          </p>
          <p className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#FFF8E7] truncate">
            {resumeData?.personalInformation?.fullName?.trim() || 'Untitled Resume Draft'}
          </p>
        </div>

        <button
          ref={exitBtnRef}
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-[#C9A86A] bg-[#680000] hover:bg-[#500000] text-xs sm:text-sm font-semibold text-[#FFF8E7] cursor-pointer"
        >
          <X className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>Exit Full Screen (Esc)</span>
        </button>
      </header>

      {/* Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 bg-[#FFF8E7] border-b border-[#C9A86A] shrink-0">
        <PreviewToolbar
          zoomState={zoomState}
          previewMode={previewMode}
          currentPage={currentPage}
          totalPages={totalPages}
          onPreviousPage={() => scrollToPage(Math.max(1, currentPage - 1))}
          onNextPage={() =>
            scrollToPage(Math.min(totalPages || 1, currentPage + 1))
          }
          onSelectPage={scrollToPage}
          isFullScreen={true}
          onToggleFullScreen={onClose}
        />
      </div>

      {previewMode === 'continuous' && (
        <div className="bg-[#E8D5A8] border-b border-[#C9A86A] px-4 sm:px-6 py-2 text-xs text-[#1A1A1A] flex items-center gap-2 shrink-0">
          <Info className="w-4 h-4 text-[#8B0000] shrink-0" aria-hidden="true" />
          <span>
            Continuous Preview Mode is active for {templateMeta.name}. Multi-page pagination is disabled to preserve two-column alignment.
          </span>
        </div>
      )}

      {/* Scrollable Pure White A4 Pages */}
      <div
        ref={setViewportRefs}
        className="flex-1 overflow-auto preview-canvas-backdrop p-4 sm:p-8"
      >
        <div className="min-w-full w-fit mx-auto flex flex-col items-center gap-6">
          {previewMode === 'continuous' ? (
            <ResumePage
              pageNumber={1}
              totalPages={1}
              isContinuous={true}
              scale={zoomState.scale}
              spec={spec}
              continuousContent={
                <ResumeTemplateRenderer
                  resume={resumeData}
                  templateId={templateMeta.id}
                  compact={false}
                />
              }
            />
          ) : (
            pages.map((pg) => (
              <ResumePage
                key={pg.pageNumber}
                ref={(el) => {
                  pageNodeRefs.current[pg.pageNumber] = el;
                }}
                pageNumber={pg.pageNumber}
                totalPages={totalPages}
                items={pg.items}
                spec={spec}
                scale={zoomState.scale}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
