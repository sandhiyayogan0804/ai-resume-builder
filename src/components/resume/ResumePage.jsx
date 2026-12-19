import { forwardRef, useRef, useState, useEffect } from 'react';
import { A4_WIDTH_PX, A4_HEIGHT_PX } from '../../utils/paginationUtils';
import { getUnzoomedHeight } from '../../utils/desktopScale';
import { TemplateBlockNode } from './templates/PaginatedDocumentBlocks';

/**
 * Pure black-and-white A4 sheet wrapper that applies visual zoom scaling without
 * altering document typography, aspect ratio (210mm x 297mm), or pagination.
 */
const ResumePage = forwardRef(function ResumePage(
  {
    pageNumber,
    totalPages,
    items,
    spec,
    scale = 1,
    continuousContent = null,
    isContinuous = false,
  },
  ref
) {
  const continuousInnerRef = useRef(null);
  const [continuousNaturalH, setContinuousNaturalH] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    if (!isContinuous) return undefined;
    const node = continuousInnerRef.current;
    if (!node) return undefined;

    const measure = () => {
      const h = getUnzoomedHeight(node) / (scale || 1);
      if (h > 0) setContinuousNaturalH(h);
    };
    measure();

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(node);
    }
    return () => {
      if (observer) observer.disconnect();
    };
  }, [isContinuous, scale, continuousContent]);

  const hasOversizedUnbreakable =
    Array.isArray(items) && items.some((it) => it.exceedsSinglePage);

  const scaledWidth = Math.round(A4_WIDTH_PX * scale);
  const scaledHeight = isContinuous
    ? Math.round(continuousNaturalH * scale)
    : hasOversizedUnbreakable
      ? undefined
      : Math.round(A4_HEIGHT_PX * scale);

  return (
    <div ref={ref} data-page-number={pageNumber} className="flex flex-col items-center">
      {!isContinuous && (
        <div
          className="flex items-center justify-between text-[11px] font-medium text-[#6B5B45] mb-1.5 px-1"
          style={{ width: `${scaledWidth}px` }}
        >
          <span>
            Page {pageNumber} of {totalPages}
          </span>
          <span>A4 (210 &times; 297 mm)</span>
        </div>
      )}

      {isContinuous ? (
        <div
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            position: 'relative',
          }}
        >
          <div
            ref={continuousInnerRef}
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {continuousContent}
          </div>
        </div>
      ) : (
        <div
          style={{
            width: `${scaledWidth}px`,
            height: scaledHeight ? `${scaledHeight}px` : undefined,
            position: 'relative',
          }}
        >
          <article
            aria-label={`Resume Page ${pageNumber} of ${totalPages}`}
            className={`preview-page-sheet tpl-customizable ${spec.fontClass} ${
              hasOversizedUnbreakable ? 'preview-page-sheet--oversized' : ''
            }`}
            style={{
              ...(spec.cssVars || {}),
              ...(spec.resolved?.html?.marginsMm
                ? {
                    paddingTop: `${spec.resolved.html.marginsMm.top}mm`,
                    paddingRight: `${spec.resolved.html.marginsMm.right}mm`,
                    paddingBottom: `${spec.resolved.html.marginsMm.bottom}mm`,
                    paddingLeft: `${spec.resolved.html.marginsMm.left}mm`,
                  }
                : {}),
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {items.map((item) => (
              <TemplateBlockNode
                key={item.id}
                block={item}
                spec={spec}
                showSectionHeading={Boolean(item.showSectionHeading)}
                partSlice={item.partSlice || null}
                showEntryHeader={item.showEntryHeader !== false}
                isContinuation={Boolean(item.isContinuation)}
                measuring={false}
              />
            ))}
          </article>
        </div>
      )}
    </div>
  );
});

export default ResumePage;
