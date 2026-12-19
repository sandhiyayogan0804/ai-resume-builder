/**
 * Document Unit Conversion Utilities (Module 14)
 *
 * Bridges CSS display units (96 DPI px) and print/PDF typographic units (72 DPI pt, mm).
 * Ensures A4 sizing (210mm x 297mm) remains proportionally consistent between
 * browser live preview and @react-pdf/renderer output.
 */

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const CSS_PX_PER_INCH = 96;
export const PT_PER_INCH = 72;
export const MM_PER_INCH = 25.4;

export const PT_TO_PX = CSS_PX_PER_INCH / PT_PER_INCH; // 1.33333...
export const PX_TO_PT = PT_PER_INCH / CSS_PX_PER_INCH; // 0.75
export const MM_TO_PX = CSS_PX_PER_INCH / MM_PER_INCH; // 3.779527...
export const MM_TO_PT = PT_PER_INCH / MM_PER_INCH; // 2.834645...

/**
 * Clamps a numeric value safely into [min, max], returning fallback when NaN/non-finite.
 */
export function clampNumber(value, min, max, fallback) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * Converts typographic points (pt) to CSS pixels (px) rounded to 2 decimal places.
 */
export function ptToPx(pt) {
  const num = Number(pt);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * PT_TO_PX * 100) / 100;
}

/**
 * Converts CSS pixels (px) to typographic points (pt) rounded to 2 decimal places.
 */
export function pxToPt(px) {
  const num = Number(px);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * PX_TO_PT * 100) / 100;
}

/**
 * Converts millimeters (mm) to CSS pixels (px) rounded to 2 decimal places.
 */
export function mmToPx(mm) {
  const num = Number(mm);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * MM_TO_PX * 100) / 100;
}

/**
 * Converts millimeters (mm) to PDF points (pt) rounded to 2 decimal places.
 */
export function mmToPt(mm) {
  const num = Number(mm);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * MM_TO_PT * 100) / 100;
}

/**
 * Formats millimeter margins safely for @react-pdf/renderer padding (`"15mm"`).
 */
export function formatMm(mm) {
  const num = Number(mm);
  if (!Number.isFinite(num)) return '15mm';
  return `${Math.round(num * 10) / 10}mm`;
}
