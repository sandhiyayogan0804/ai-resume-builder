/**
 * Measured A4 pagination utilities for Module 11 – Live Preview.
 * Uses CSS reference resolution (96 DPI: 1mm = 96 / 25.4 px) matching
 * 210mm x 297mm A4 dimensions and 16mm top/bottom document margins.
 */

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const PAGE_MARGIN_Y_MM = 16;
export const PAGE_MARGIN_X_MM = 18;
export const MM_TO_PX = 96 / 25.4;

export const A4_WIDTH_PX = Math.round(A4_WIDTH_MM * MM_TO_PX * 100) / 100;
export const A4_HEIGHT_PX = Math.round(A4_HEIGHT_MM * MM_TO_PX * 100) / 100;
export const PAGE_CONTENT_HEIGHT_PX =
  Math.round((A4_HEIGHT_MM - PAGE_MARGIN_Y_MM * 2) * MM_TO_PX * 100) / 100;

export const MAX_PAGINATED_PAGES = 30;

/**
 * Splits long text cleanly by paragraphs first, then by word boundaries
 * when an individual paragraph is unusually large so oversized blocks can
 * paginate cleanly without clipping or creating infinite loops.
 */
export function splitTextIntoChunks(text, maxParagraphChars = 420) {
  const raw = typeof text === 'string' ? text.trim() : '';
  if (!raw) return [];

  const paragraphs = raw
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks = [];
  for (const para of paragraphs) {
    const lines = para
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    for (const line of lines) {
      if (line.length <= maxParagraphChars) {
        chunks.push(line);
        continue;
      }

      const words = line.split(/\s+/);
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length > maxParagraphChars && current) {
          chunks.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) chunks.push(current);
    }
  }

  return chunks;
}

/**
 * Packs DOM-measured resume blocks into A4 pages of height `maxContentHeightPx`.
 *
 * Input block shape:
 * {
 *   id: string,
 *   sectionKey?: string,
 *   sectionHeading?: string,
 *   headingHeightPx?: number, // Present on the first block of each section
 *   heightPx: number,         // Measured DOM height of this entry/block alone
 *   gapBeforePx?: number,     // Margin/spacing before block inside same page
 *   subParts?: Array<{ id: string, heightPx: number, data: any }>,
 *   entryHeaderHeightPx?: number,
 *   payload?: any,
 * }
 *
 * Guarantees:
 * 1. Never splits a section heading from its first content item.
 * 2. Keeps individual entries intact when they fit on remaining/fresh page space.
 * 3. Splits oversized entries at paragraph/bullet `subParts` boundaries when needed.
 * 4. Enforces strict progress + MAX_PAGINATED_PAGES guard so loops always terminate.
 */
export function packMeasuredBlocksIntoPages(
  measuredBlocks,
  maxContentHeightPx = PAGE_CONTENT_HEIGHT_PX
) {
  const safeMax =
    typeof maxContentHeightPx === 'number' && maxContentHeightPx > 120
      ? maxContentHeightPx
      : PAGE_CONTENT_HEIGHT_PX;

  const list = Array.isArray(measuredBlocks) ? measuredBlocks : [];
  if (list.length === 0) {
    return {
      pages: [{ pageNumber: 1, items: [] }],
      totalPages: 1,
      truncatedByMaxLimit: false,
    };
  }

  const pages = [];
  let currentItems = [];
  let currentUsed = 0;
  let truncatedByMaxLimit = false;

  const pushPage = () => {
    if (pages.length >= MAX_PAGINATED_PAGES) {
      truncatedByMaxLimit = true;
      return false;
    }
    pages.push({
      pageNumber: pages.length + 1,
      items: currentItems,
    });
    currentItems = [];
    currentUsed = 0;
    return true;
  };

  for (const block of list) {
    if (pages.length >= MAX_PAGINATED_PAGES) {
      truncatedByMaxLimit = true;
      break;
    }

    const headingHeight = Number(block.headingHeightPx) || 0;
    const itemHeight = Math.max(0, Number(block.heightPx) || 0);
    const gapBefore = currentItems.length > 0 ? Number(block.gapBeforePx) || 0 : 0;
    const totalNeededHere = gapBefore + headingHeight + itemHeight;

    // Case 1: Fits completely on the current page
    if (currentUsed + totalNeededHere <= safeMax) {
      currentItems.push({
        ...block,
        showSectionHeading: Boolean(block.sectionHeading && headingHeight >= 0 && block.isSectionStart),
        partSlice: null,
        isContinuation: false,
      });
      currentUsed += totalNeededHere;
      continue;
    }

    // Case 2: Fits cleanly on a fresh page -> move entire [heading + item] to next page
    if (headingHeight + itemHeight <= safeMax) {
      if (currentItems.length > 0) {
        if (!pushPage()) break;
      }
      currentItems.push({
        ...block,
        showSectionHeading: Boolean(block.sectionHeading && block.isSectionStart),
        partSlice: null,
        isContinuation: false,
      });
      currentUsed = headingHeight + itemHeight;
      continue;
    }

    // Case 3: Oversized single block (exceeds single A4 page content height)
    const subParts = Array.isArray(block.subParts) ? block.subParts : null;
    if (!subParts || subParts.length <= 1) {
      if (currentItems.length > 0) {
        if (!pushPage()) break;
      }
      currentItems.push({
        ...block,
        showSectionHeading: Boolean(block.sectionHeading && block.isSectionStart),
        partSlice: null,
        isContinuation: false,
        exceedsSinglePage: true,
      });
      currentUsed = safeMax;
      continue;
    }

    // Split oversized entry cleanly across subParts boundaries
    let cursor = 0;
    const entryHeaderH = Number(block.entryHeaderHeightPx) || 0;
    let isFirstSliceOfEntry = true;

    while (cursor < subParts.length) {
      if (pages.length >= MAX_PAGINATED_PAGES) {
        truncatedByMaxLimit = true;
        break;
      }

      const sliceHeadingH = isFirstSliceOfEntry ? headingHeight : 0;
      const sliceEntryHeaderH = isFirstSliceOfEntry ? entryHeaderH : 0;
      const sliceGap = currentItems.length > 0 ? Number(block.gapBeforePx) || 0 : 0;
      const fixedCostHere = sliceGap + sliceHeadingH + sliceEntryHeaderH;

      // Ensure at least first subPart fits alongside fixedCostHere; otherwise start new page
      const firstSubH = Math.max(0, Number(subParts[cursor].heightPx) || 0);
      if (
        currentItems.length > 0 &&
        currentUsed + fixedCostHere + firstSubH > safeMax
      ) {
        if (!pushPage()) break;
      }

      const actualFixedCost =
        (currentItems.length > 0 ? Number(block.gapBeforePx) || 0 : 0) +
        sliceHeadingH +
        sliceEntryHeaderH;

      const startCursor = cursor;
      let usedByParts = 0;

      while (cursor < subParts.length) {
        const partH = Math.max(0, Number(subParts[cursor].heightPx) || 0);
        const wouldUse = currentUsed + actualFixedCost + usedByParts + partH;
        // Always take at least 1 subPart on this slice to guarantee forward progress
        if (wouldUse <= safeMax || cursor === startCursor) {
          usedByParts += partH;
          cursor += 1;
        } else {
          break;
        }
      }

      currentItems.push({
        ...block,
        id: `${block.id}__part_${startCursor}`,
        showSectionHeading: Boolean(
          isFirstSliceOfEntry && block.sectionHeading && block.isSectionStart
        ),
        showEntryHeader: isFirstSliceOfEntry,
        isContinuation: !isFirstSliceOfEntry,
        partSlice: {
          startIndex: startCursor,
          endIndex: cursor,
          items: subParts.slice(startCursor, cursor).map((sp) => sp.data),
        },
      });

      currentUsed += actualFixedCost + usedByParts;
      isFirstSliceOfEntry = false;

      if (cursor < subParts.length) {
        if (!pushPage()) break;
      }
    }
  }

  if (currentItems.length > 0 && pages.length < MAX_PAGINATED_PAGES) {
    pages.push({
      pageNumber: pages.length + 1,
      items: currentItems,
    });
  }

  if (pages.length === 0) {
    pages.push({ pageNumber: 1, items: [] });
  }

  return {
    pages,
    totalPages: pages.length,
    truncatedByMaxLimit,
  };
}
