import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { A4_WIDTH_PX, A4_HEIGHT_PX } from '../utils/paginationUtils';
import { getViewportDimensions } from '../utils/desktopScale';

export const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
export const MIN_MANUAL_ZOOM = 0.5;
export const MAX_MANUAL_ZOOM = 2.0;
export const ZOOM_STEP = 0.1;

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Manages live preview zoom (50%-200% manual increments, direct selection,
 * Reset to 100%, and dynamic Fit to Width / Fit to Page modes) without
 * altering resume content or triggering document repagination.
 */
export function usePreviewZoom({ initialFitMode = 'fit-width' } = {}) {
  const viewportRef = useRef(null);
  const [fitMode, setFitMode] = useState(initialFitMode);
  const [manualZoom, setManualZoom] = useState(1.0);
  const [containerSize, setContainerSize] = useState(() => {
    const vp = getViewportDimensions();
    return {
      width: Math.min(vp.width, 900),
      height: Math.min(vp.height, 700),
    };
  });

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 || h > 0) {
        setContainerSize({
          width: w,
          height: h,
        });
      }
    };

    updateSize();

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        updateSize();
      });
      observer.observe(el);
    }

    window.addEventListener('resize', updateSize);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  const scale = useMemo(() => {
    const usableW = Math.max(200, containerSize.width - 32);
    const usableH = Math.max(260, containerSize.height - 32);

    if (fitMode === 'fit-width') {
      return clamp(usableW / A4_WIDTH_PX, 0.2, MAX_MANUAL_ZOOM);
    }
    if (fitMode === 'fit-page') {
      return clamp(
        Math.min(usableW / A4_WIDTH_PX, usableH / A4_HEIGHT_PX),
        0.2,
        MAX_MANUAL_ZOOM
      );
    }
    return clamp(manualZoom, MIN_MANUAL_ZOOM, MAX_MANUAL_ZOOM);
  }, [fitMode, manualZoom, containerSize.width, containerSize.height]);

  const zoomPercentage = Math.round(scale * 100);

  const zoomIn = useCallback(() => {
    const base = Math.round(scale * 10) / 10;
    const next = clamp(Math.round((base + ZOOM_STEP) * 10) / 10, MIN_MANUAL_ZOOM, MAX_MANUAL_ZOOM);
    setFitMode('manual');
    setManualZoom(next);
  }, [scale]);

  const zoomOut = useCallback(() => {
    const base = Math.round(scale * 10) / 10;
    const next = clamp(Math.round((base - ZOOM_STEP) * 10) / 10, MIN_MANUAL_ZOOM, MAX_MANUAL_ZOOM);
    setFitMode('manual');
    setManualZoom(next);
  }, [scale]);

  const setZoomPercent = useCallback((percent) => {
    const num = Number(percent);
    if (Number.isNaN(num)) return;
    setFitMode('manual');
    setManualZoom(clamp(num / 100, MIN_MANUAL_ZOOM, MAX_MANUAL_ZOOM));
  }, []);

  const resetZoom = useCallback(() => {
    setFitMode('manual');
    setManualZoom(1.0);
  }, []);

  const enableFitWidth = useCallback(() => {
    setFitMode('fit-width');
  }, []);

  const enableFitPage = useCallback(() => {
    setFitMode('fit-page');
  }, []);

  const canZoomIn = zoomPercentage < Math.round(MAX_MANUAL_ZOOM * 100);
  const canZoomOut =
    fitMode === 'manual'
      ? zoomPercentage > Math.round(MIN_MANUAL_ZOOM * 100)
      : zoomPercentage > 25;

  return {
    viewportRef,
    scale,
    zoomPercentage,
    fitMode,
    canZoomIn,
    canZoomOut,
    zoomIn,
    zoomOut,
    setZoomPercent,
    resetZoom,
    enableFitWidth,
    enableFitPage,
  };
}
