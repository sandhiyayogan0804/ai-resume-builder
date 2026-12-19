import { useState, useRef, useEffect, useMemo } from 'react';
import { Info, AlertCircle, FileText, Edit3 } from 'lucide-react';
import '../../styles/resumePreview.css';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../../data/resumeTemplates';
import { usePreviewZoom } from '../../hooks/usePreviewZoom';
import { useResumePagination } from '../../hooks/useResumePagination';
import { MeasurementStagingTree } from './templates/PaginatedDocumentBlocks';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';
import PreviewToolbar from './PreviewToolbar';
import ResumePage from './ResumePage';
import FullScreenPreview from './FullScreenPreview';

/**
 * Advanced Live Resume Preview (Module 11):
 * Renders real-time in-memory resume content onto measured A4 (210mm x 297mm) pages
 * with zoom (50%-200%, Fit Width, Fit Page), page navigation, continuous fallback
 * for multi-column layouts, and accessible Full-Screen viewer.
 */
export default function LivePreview({
  resumeData,
  selectedTemplateId,
  onEditPersonal,
}) {
  const triggerFullScreenFocusRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const pageRefs = useRef({});
  const programmaticScrollRef = useRef(false);

  const hasInvalidSavedTemplate =
    Boolean(selectedTemplateId) && !isValidTemplateId(selectedTemplateId);
  const effectiveTemplateId =
    selectedTemplateId && isValidTemplateId(selectedTemplateId)
      ? selectedTemplateId
      : DEFAULT_TEMPLATE_ID;
  const templateMeta = getTemplateById(effectiveTemplateId);

  const [currentPage, setCurrentPage] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const zoomState = usePreviewZoom({ initialFitMode: 'fit-width' });
  const {
    measurementHostRef,
    spec,
    blocks,
    supportsPagination,
    previewMode,
    pages,
    totalPages,
    truncatedByMaxLimit,
    isRecalculating,
  } = useResumePagination({
    resume: resumeData,
    templateId: effectiveTemplateId,
  });

  // Keep currentPage within [1, totalPages] after content/template edits
  useEffect(() => {
    if (previewMode === 'continuous') {
      setCurrentPage(1);
      return;
    }
    const maxP = Math.max(1, totalPages || 1);
    setCurrentPage((prev) => Math.min(maxP, Math.max(1, prev)));
  }, [totalPages, previewMode]);

  const setViewportRefs = (node) => {
    scrollContainerRef.current = node;
    zoomState.viewportRef.current = node;
  };

  const handleSelectPage = (targetPage) => {
    const safePage = Math.min(Math.max(1, totalPages || 1), Math.max(1, targetPage));
    setCurrentPage(safePage);

    const pageEl = pageRefs.current[safePage];
    const scroller = scrollContainerRef.current;
    if (pageEl && scroller) {
      programmaticScrollRef.current = true;
      const offsetTop = pageEl.offsetTop - scroller.offsetTop;
      scroller.scrollTo({
        top: Math.max(0, offsetTop - 12),
        behavior: 'smooth',
      });
      setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 350);
    }
  };

  const handleViewportScroll = () => {
    if (
      programmaticScrollRef.current ||
      previewMode === 'continuous' ||
      !scrollContainerRef.current
    ) {
      return;
    }
    const scroller = scrollContainerRef.current;
    const scrollTop = scroller.scrollTop + 80;
    let bestPage = 1;
    let smallestDist = Infinity;

    for (const pg of pages) {
      const el = pageRefs.current[pg.pageNumber];
      if (!el) continue;
      const dist = Math.abs(el.offsetTop - scroller.offsetTop - scrollTop);
      if (dist < smallestDist) {
        smallestDist = dist;
        bestPage = pg.pageNumber;
      }
    }
    setCurrentPage((prev) => (prev !== bestPage ? bestPage : prev));
  };

  const hasAnyResumeData = useMemo(() => {
    const pi = resumeData?.personalInformation || {};
    return Boolean(
      pi.fullName?.trim() ||
        pi.email?.trim() ||
        pi.phone?.trim() ||
        resumeData?.professionalSummary?.trim() ||
        resumeData?.careerObjective?.trim() ||
        (resumeData?.education || []).length > 0 ||
        (resumeData?.workExperience || []).length > 0 ||
        (resumeData?.skills?.technicalSkills || []).length > 0 ||
        (resumeData?.skills?.softSkills || []).length > 0 ||
        (resumeData?.skills?.toolsAndTechnologies || []).length > 0 ||
        (resumeData?.skills?.languages || []).length > 0 ||
        (resumeData?.projects || []).length > 0 ||
        (resumeData?.certifications || []).length > 0
    );
  }, [resumeData]);

  return (
    <div
      ref={triggerFullScreenFocusRef}
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-3 sm:p-4 shadow-sm space-y-3"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#C9A86A]/70">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
            Live Resume Preview
          </h2>
          <p className="text-xs text-[#6B5B45]">
            Template: <strong className="text-[#1A1A1A]">{templateMeta.name}</strong>
            {' '}&bull;{' '}
            {previewMode === 'continuous'
              ? 'Continuous A4 Document'
              : `${totalPages} ${totalPages === 1 ? 'Page' : 'Pages'} (Measured A4)`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isRecalculating && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A]">
              Updating pages...
            </span>
          )}
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-white text-black border border-neutral-400">
            Pure B&amp;W
          </span>
        </div>
      </div>

      {/* Invalid template fallback warning */}
      {hasInvalidSavedTemplate && (
        <div
          role="alert"
          className="p-2.5 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            The previously selected template ID ({selectedTemplateId}) could not be found. Displaying Classic Professional fallback.
          </span>
        </div>
      )}

      {/* Continuous preview notice for two-column template */}
      {previewMode === 'continuous' && (
        <div className="p-2.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 text-xs text-[#1A1A1A] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Continuous Preview Mode:</strong> {templateMeta.name} uses a two-column grid whose columns flow independently. Multi-page page-break slicing is disabled to avoid losing or misaligning column content.
          </span>
        </div>
      )}

      {truncatedByMaxLimit && (
        <div className="p-2.5 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Preview pagination reached the safety page limit. Consider condensing older entries or switching to Continuous Mode.
          </span>
        </div>
      )}

      {/* Toolbar */}
      <PreviewToolbar
        zoomState={zoomState}
        previewMode={previewMode}
        currentPage={currentPage}
        totalPages={totalPages}
        onPreviousPage={() => handleSelectPage(currentPage - 1)}
        onNextPage={() => handleSelectPage(currentPage + 1)}
        onSelectPage={handleSelectPage}
        isFullScreen={isFullScreen}
        onToggleFullScreen={() => setIsFullScreen(true)}
      />

      {/* Hidden zoom-independent 210mm DOM measurement host */}
      {supportsPagination && (
        <div
          ref={measurementHostRef}
          aria-hidden="true"
          className="preview-measurement-host tpl-customizable"
          style={{
            ...(spec.cssVars || {}),
            ...(spec.resolved?.html?.marginsMm
              ? {
                  paddingLeft: `${spec.resolved.html.marginsMm.left}mm`,
                  paddingRight: `${spec.resolved.html.marginsMm.right}mm`,
                }
              : {}),
          }}
        >
          <MeasurementStagingTree blocks={blocks} spec={spec} />
        </div>
      )}

      {/* Empty resume helper banner (renders real empty document below without sample data) */}
      {!hasAnyResumeData && (
        <div className="p-3 rounded-sm border border-dashed border-[#C9A86A] bg-[#E8D5A8]/40 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1A1A1A]">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#8B0000] shrink-0" aria-hidden="true" />
            <span>
              Your resume is currently empty. Only information you enter will appear in the document below.
            </span>
          </div>
          {onEditPersonal && (
            <button
              type="button"
              onClick={onEditPersonal}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#8B0000] text-[#FFF8E7] font-semibold cursor-pointer"
            >
              <Edit3 className="w-3 h-3 text-[#C9A86A]" aria-hidden="true" />
              <span>Add Personal Information</span>
            </button>
          )}
        </div>
      )}

      {/* Scrollable A4 Viewport Container */}
      <div
        ref={setViewportRefs}
        onScroll={handleViewportScroll}
        className="preview-canvas-backdrop border border-[#C9A86A] rounded-sm p-4 sm:p-6 overflow-auto max-h-[calc(var(--scaled-vh,100vh)*0.68)] min-h-[380px]"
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
                  pageRefs.current[pg.pageNumber] = el;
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

      {/* Pagination Disclaimer */}
      <p className="text-[11px] text-[#6B5B45] leading-relaxed">
        Preview pagination measures rendered HTML layout at A4 (210 &times; 297 mm) reference proportions and does not guarantee identical browser/PDF engine pagination. Export downloadable PDFs anytime in the PDF Download or Theme Customization step.
      </p>

      {/* Accessible Full-Screen Viewer */}
      <FullScreenPreview
        open={isFullScreen}
        onClose={() => setIsFullScreen(false)}
        resumeData={resumeData}
        templateMeta={templateMeta}
        spec={spec}
        previewMode={previewMode}
        pages={pages}
        totalPages={totalPages}
        currentPage={currentPage}
        onSelectPage={setCurrentPage}
        initialFitMode="fit-page"
      />
    </div>
  );
}
