/**
 * Desktop-Proportional Scaling Utility
 *
 * Keeps the desktop layout (1280px reference width) intact across all screen sizes
 * by proportionally scaling viewports narrower than 1280px without disabling
 * browser pinch-to-zoom or accessibility zoom.
 */

export const DESKTOP_DESIGN_WIDTH = 1280;

export function getViewportDimensions() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { width: DESKTOP_DESIGN_WIDTH, height: 800 };
  }
  const width =
    document.documentElement.clientWidth ||
    window.innerWidth ||
    DESKTOP_DESIGN_WIDTH;
  const height =
    document.documentElement.clientHeight || window.innerHeight || 800;
  return { width, height };
}

export function syncDesktopScale() {
  if (typeof document === 'undefined') return 1;
  const root = document.documentElement;
  const { width, height } = getViewportDimensions();

  if (width > 0 && width < DESKTOP_DESIGN_WIDTH) {
    const scale = Math.round((width / DESKTOP_DESIGN_WIDTH) * 100000) / 100000;
    const scaledVh = Math.ceil(height / scale);
    root.style.setProperty('--desktop-zoom', String(scale));
    root.style.setProperty('--scaled-vh', `${scaledVh}px`);
    root.classList.add('is-desktop-scaled');
    return scale;
  }

  root.style.removeProperty('--desktop-zoom');
  root.style.removeProperty('--scaled-vh');
  root.classList.remove('is-desktop-scaled');
  return 1;
}

export function initDesktopScale() {
  if (typeof window === 'undefined') return () => {};
  syncDesktopScale();

  const onResize = () => syncDesktopScale();
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', onResize);
  };
}

export function getDesktopZoomFactor() {
  if (typeof document === 'undefined') return 1;
  if (!document.documentElement.classList.contains('is-desktop-scaled')) {
    return 1;
  }
  const raw = Number(
    document.documentElement.style.getPropertyValue('--desktop-zoom')
  );
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

/**
 * Measures unzoomed CSS layout height in desktop coordinate pixels cleanly
 * regardless of whether the browser scales getBoundingClientRect() with CSS `zoom`.
 */
export function getUnzoomedHeight(el) {
  if (!el) return 0;
  const zoom = getDesktopZoomFactor();
  const rectH = el.getBoundingClientRect().height;
  if (zoom === 1) return Math.ceil(rectH);

  const offsetH = el.offsetHeight || 0;
  if (offsetH > 0 && Math.abs(rectH - offsetH * zoom) < Math.abs(rectH - offsetH)) {
    return Math.ceil(rectH / zoom);
  }
  return Math.ceil(rectH || offsetH);
}
