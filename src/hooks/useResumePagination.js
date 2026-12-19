import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import {
  PAGE_CONTENT_HEIGHT_PX,
  packMeasuredBlocksIntoPages,
} from '../utils/paginationUtils';
import { getUnzoomedHeight } from '../utils/desktopScale';
import {
  getSingleColumnTemplateSpec,
  buildPaginatedBlockDescriptors,
} from '../components/resume/templates/PaginatedDocumentBlocks';

/**
 * Measures rendered DOM heights inside a zoom-independent 210mm measurement host
 * and returns dynamically paginated A4 pages for supported single-column templates,
 * or explicit 'continuous' preview mode for multi-column templates.
 */
export function useResumePagination({ resume, templateId }) {
  const measurementHostRef = useRef(null);
  const spec = useMemo(
    () => getSingleColumnTemplateSpec(templateId, resume?.customization),
    [templateId, resume?.customization]
  );

  const supportsPagination = spec.supportsPagination;
  const previewMode = supportsPagination ? 'paginated' : 'continuous';

  const { blocks } = useMemo(
    () =>
      supportsPagination
        ? buildPaginatedBlockDescriptors(resume, templateId)
        : { blocks: [] },
    [resume, templateId, supportsPagination]
  );

  const [paginationResult, setPaginationResult] = useState(() => ({
    pages: [{ pageNumber: 1, items: blocks }],
    totalPages: 1,
    truncatedByMaxLimit: false,
  }));
  const [isRecalculating, setIsRecalculating] = useState(false);

  const measureAndPaginate = useCallback(() => {
    if (!supportsPagination) {
      setIsRecalculating(false);
      return;
    }

    const host = measurementHostRef.current;
    if (!host) return;

    const measuredBlocks = blocks.map((block) => {
      const el = host.querySelector(`[data-block-id="${block.id}"]`);
      const headingEl = host.querySelector(`[data-heading-for="${block.id}"]`);
      const entryHeaderEl = host.querySelector(
        `[data-entry-header-for="${block.id}"]`
      );
      const subEls = host.querySelectorAll(`[data-subpart-for="${block.id}"]`);

      const heightPx = getUnzoomedHeight(el);
      const headingHeightPx = getUnzoomedHeight(headingEl);
      const entryHeaderHeightPx = getUnzoomedHeight(entryHeaderEl);

      let subParts = null;
      if (
        Array.isArray(block.subPartsDescriptor) &&
        subEls &&
        subEls.length === block.subPartsDescriptor.length
      ) {
        subParts = block.subPartsDescriptor.map((desc, idx) => ({
          id: desc.id,
          data: desc.data,
          heightPx: getUnzoomedHeight(subEls[idx]),
        }));
      }

      return {
        ...block,
        heightPx,
        headingHeightPx,
        entryHeaderHeightPx,
        subParts,
      };
    });

    const packed = packMeasuredBlocksIntoPages(
      measuredBlocks,
      spec.pageContentHeightPx || PAGE_CONTENT_HEIGHT_PX
    );
    setPaginationResult(packed);
    setIsRecalculating(false);
  }, [blocks, supportsPagination, spec.pageContentHeightPx]);

  // Immediate measurement after DOM update, debounced cleanly only when rapid typing occurs
  useLayoutEffect(() => {
    if (!supportsPagination) {
      setIsRecalculating(false);
      return undefined;
    }

    setIsRecalculating(true);
    const frameId = requestAnimationFrame(() => {
      measureAndPaginate();
    });

    return () => cancelAnimationFrame(frameId);
  }, [measureAndPaginate, supportsPagination]);

  // Recalculate once custom fonts or optional grayscale images finish loading
  useEffect(() => {
    if (!supportsPagination) return undefined;
    let active = true;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) measureAndPaginate();
      });
    }

    const host = measurementHostRef.current;
    const imgs = host ? Array.from(host.querySelectorAll('img')) : [];
    const onLoad = () => {
      if (active) measureAndPaginate();
    };
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', onLoad, { once: true });
      }
    });

    return () => {
      active = false;
      imgs.forEach((img) => img.removeEventListener('load', onLoad));
    };
  }, [measureAndPaginate, supportsPagination, blocks]);

  return {
    measurementHostRef,
    spec,
    blocks,
    supportsPagination,
    previewMode,
    pages: paginationResult.pages,
    totalPages: supportsPagination ? paginationResult.totalPages : null,
    truncatedByMaxLimit: paginationResult.truncatedByMaxLimit,
    isRecalculating,
  };
}
