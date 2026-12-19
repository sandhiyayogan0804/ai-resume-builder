import { A4_WIDTH_MM, clampNumber } from './documentUnitConversion.js';
import {
  RESUME_FONT_MAP,
  RESUME_STYLE_PRESETS,
  getStylePresetById,
} from '../data/resumeStylePresets.js';

/**
 * Module 14 – Customization Schema, Validation & Sanitization Utilities
 *
 * Ensures saved or imported customization objects remain strictly bounded,
 * pure black-and-white safe, and resilient against corrupted or legacy records.
 */

export const CUSTOMIZATION_SCHEMA_VERSION = 1;

export const CUSTOMIZATION_BOUNDS = {
  bodySizePt: { min: 9, max: 12, step: 0.5 },
  headingSizePt: { min: 10, max: 14, step: 0.5 },
  nameSizePt: { min: 16, max: 24, step: 0.5 },
  lineHeight: { min: 1.15, max: 1.75, step: 0.05 },
  sectionSpacingPx: { min: 8, max: 28, step: 1 },
  entrySpacingPx: { min: 4, max: 16, step: 1 },
  paragraphSpacingPx: { min: 2, max: 10, step: 1 },
  marginMm: { min: 10, max: 25, step: 1 },
  minPrintableContentWidthMm: 120, // Ensures A4 (210mm) - left - right >= 120mm
  dividerThicknessPx: [1, 2],
};

export const VALID_HEADING_CASES = ['default', 'uppercase', 'titlecase'];
export const VALID_HEADING_WEIGHTS = ['default', 'normal', 'bold'];
export const VALID_HEADER_ALIGNMENTS = ['default', 'left', 'center'];
export const VALID_HEADING_ALIGNMENTS = ['default', 'left', 'center'];
export const VALID_BODY_ALIGNMENTS = ['default', 'left', 'justify'];
export const VALID_DIVIDER_STYLES = ['default', 'solid', 'thin', 'double', 'dashed', 'none'];
export const VALID_BULLET_STYLES = ['default', 'disc', 'hyphen', 'numbered'];
export const VALID_PHOTO_SIZES = ['default', 'small', 'medium', 'large'];
export const VALID_PHOTO_SHAPES = ['default', 'square', 'rounded', 'circular'];
export const VALID_MARGIN_PRESETS = ['default', 'compact', 'standard', 'wide', 'custom'];

/**
 * Default resume customization record (v1).
 * `null` or `'default'` values allow the active template baseline to apply cleanly.
 */
export function createDefaultCustomization() {
  return {
    version: CUSTOMIZATION_SCHEMA_VERSION,
    presetId: 'template-default',
    typography: {
      bodyFontFamily: 'default',
      headingFontFamily: 'default',
      bodySizePt: null,
      headingSizePt: null,
      nameSizePt: null,
      headingCase: 'default',
      headingWeight: 'default',
    },
    layout: {
      headerAlignment: 'default',
      headingAlignment: 'default',
      bodyAlignment: 'default',
      lineHeight: null,
      sectionSpacingPx: null,
      entrySpacingPx: null,
      paragraphSpacingPx: null,
      marginsMm: {
        preset: 'default',
        top: null,
        right: null,
        bottom: null,
        left: null,
      },
    },
    elements: {
      dividerStyle: 'default',
      dividerThicknessPx: null,
      bulletStyle: 'default',
    },
    photo: {
      size: 'default',
      shape: 'default',
    },
  };
}

function sanitizeOptionalRange(value, min, max) {
  if (value === null || value === undefined || value === '' || value === 'default') {
    return null;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return clampNumber(num, min, max, null);
}

function pickValidOption(value, validList, fallback = 'default') {
  return typeof value === 'string' && validList.includes(value) ? value : fallback;
}

function pickValidFont(value) {
  if (typeof value !== 'string') return 'default';
  return RESUME_FONT_MAP[value] ? value : 'default';
}

/**
 * Applies a preset's overrides onto a base customization object without touching
 * unrelated resume fields or `selectedTemplateId`.
 */
export function applyPresetToCustomization(currentCustomization, presetId) {
  const base = createDefaultCustomization();
  const current = validateAndNormalizeCustomization(currentCustomization).customization;
  const preset = getStylePresetById(presetId);

  if (!preset || !preset.overrides) {
    return {
      ...base,
      photo: { ...current.photo }, // Preserve explicit user photo size/shape preference
    };
  }

  return validateAndNormalizeCustomization({
    version: CUSTOMIZATION_SCHEMA_VERSION,
    presetId: preset.id,
    typography: {
      ...base.typography,
      ...(preset.overrides.typography || {}),
    },
    layout: {
      ...base.layout,
      ...(preset.overrides.layout || {}),
      marginsMm: {
        preset: preset.overrides.layout?.marginsMm ? 'custom' : 'default',
        ...(preset.overrides.layout?.marginsMm || {
          top: null,
          right: null,
          bottom: null,
          left: null,
        }),
      },
    },
    elements: {
      ...base.elements,
      ...(preset.overrides.elements || {}),
    },
    photo: { ...current.photo },
  }).customization;
}

/**
 * Validates, clamps, and normalizes any saved/edited customization object.
 * Strips unknown keys (including any injected color values) so resume output
 * strictly preserves #FFFFFF backgrounds and #000000 typography.
 */
export function validateAndNormalizeCustomization(raw) {
  const defaults = createDefaultCustomization();
  const warnings = [];

  if (!raw || typeof raw !== 'object') {
    return { customization: defaults, warnings, isCustomized: false };
  }

  const presetExists = RESUME_STYLE_PRESETS.some((p) => p.id === raw.presetId);
  const presetId = presetExists ? raw.presetId : 'template-default';

  const rawTypo = raw.typography && typeof raw.typography === 'object' ? raw.typography : {};
  const rawLayout = raw.layout && typeof raw.layout === 'object' ? raw.layout : {};
  const rawMargins =
    rawLayout.marginsMm && typeof rawLayout.marginsMm === 'object'
      ? rawLayout.marginsMm
      : {};
  const rawElements =
    raw.elements && typeof raw.elements === 'object' ? raw.elements : {};
  const rawPhoto = raw.photo && typeof raw.photo === 'object' ? raw.photo : {};

  let leftMm = sanitizeOptionalRange(
    rawMargins.left,
    CUSTOMIZATION_BOUNDS.marginMm.min,
    CUSTOMIZATION_BOUNDS.marginMm.max
  );
  let rightMm = sanitizeOptionalRange(
    rawMargins.right,
    CUSTOMIZATION_BOUNDS.marginMm.min,
    CUSTOMIZATION_BOUNDS.marginMm.max
  );
  const topMm = sanitizeOptionalRange(
    rawMargins.top,
    CUSTOMIZATION_BOUNDS.marginMm.min,
    CUSTOMIZATION_BOUNDS.marginMm.max
  );
  const bottomMm = sanitizeOptionalRange(
    rawMargins.bottom,
    CUSTOMIZATION_BOUNDS.marginMm.min,
    CUSTOMIZATION_BOUNDS.marginMm.max
  );

  // Enforce safe readable content width (>= 120mm on 210mm A4)
  if (leftMm !== null && rightMm !== null) {
    const contentWidth = A4_WIDTH_MM - leftMm - rightMm;
    if (contentWidth < CUSTOMIZATION_BOUNDS.minPrintableContentWidthMm) {
      const maxEach = Math.floor(
        (A4_WIDTH_MM - CUSTOMIZATION_BOUNDS.minPrintableContentWidthMm) / 2
      );
      leftMm = Math.min(leftMm, maxEach);
      rightMm = Math.min(rightMm, maxEach);
      warnings.push(
        `Combined horizontal margins cannot exceed ${A4_WIDTH_MM - CUSTOMIZATION_BOUNDS.minPrintableContentWidthMm}mm so readable content width remains at least ${CUSTOMIZATION_BOUNDS.minPrintableContentWidthMm}mm.`
      );
    }
  }

  let rawThickness = rawElements.dividerThicknessPx;
  if (rawThickness !== null && rawThickness !== undefined && rawThickness !== 'default') {
    const num = Number(rawThickness);
    rawThickness = CUSTOMIZATION_BOUNDS.dividerThicknessPx.includes(num) ? num : null;
  } else {
    rawThickness = null;
  }

  const normalized = {
    version: CUSTOMIZATION_SCHEMA_VERSION,
    presetId,
    typography: {
      bodyFontFamily: pickValidFont(rawTypo.bodyFontFamily),
      headingFontFamily: pickValidFont(rawTypo.headingFontFamily),
      bodySizePt: sanitizeOptionalRange(
        rawTypo.bodySizePt,
        CUSTOMIZATION_BOUNDS.bodySizePt.min,
        CUSTOMIZATION_BOUNDS.bodySizePt.max
      ),
      headingSizePt: sanitizeOptionalRange(
        rawTypo.headingSizePt,
        CUSTOMIZATION_BOUNDS.headingSizePt.min,
        CUSTOMIZATION_BOUNDS.headingSizePt.max
      ),
      nameSizePt: sanitizeOptionalRange(
        rawTypo.nameSizePt,
        CUSTOMIZATION_BOUNDS.nameSizePt.min,
        CUSTOMIZATION_BOUNDS.nameSizePt.max
      ),
      headingCase: pickValidOption(rawTypo.headingCase, VALID_HEADING_CASES),
      headingWeight: pickValidOption(rawTypo.headingWeight, VALID_HEADING_WEIGHTS),
    },
    layout: {
      headerAlignment: pickValidOption(rawLayout.headerAlignment, VALID_HEADER_ALIGNMENTS),
      headingAlignment: pickValidOption(rawLayout.headingAlignment, VALID_HEADING_ALIGNMENTS),
      bodyAlignment: pickValidOption(rawLayout.bodyAlignment, VALID_BODY_ALIGNMENTS),
      lineHeight: sanitizeOptionalRange(
        rawLayout.lineHeight,
        CUSTOMIZATION_BOUNDS.lineHeight.min,
        CUSTOMIZATION_BOUNDS.lineHeight.max
      ),
      sectionSpacingPx: sanitizeOptionalRange(
        rawLayout.sectionSpacingPx,
        CUSTOMIZATION_BOUNDS.sectionSpacingPx.min,
        CUSTOMIZATION_BOUNDS.sectionSpacingPx.max
      ),
      entrySpacingPx: sanitizeOptionalRange(
        rawLayout.entrySpacingPx,
        CUSTOMIZATION_BOUNDS.entrySpacingPx.min,
        CUSTOMIZATION_BOUNDS.entrySpacingPx.max
      ),
      paragraphSpacingPx: sanitizeOptionalRange(
        rawLayout.paragraphSpacingPx,
        CUSTOMIZATION_BOUNDS.paragraphSpacingPx.min,
        CUSTOMIZATION_BOUNDS.paragraphSpacingPx.max
      ),
      marginsMm: {
        preset: pickValidOption(rawMargins.preset, VALID_MARGIN_PRESETS),
        top: topMm,
        right: rightMm,
        bottom: bottomMm,
        left: leftMm,
      },
    },
    elements: {
      dividerStyle: pickValidOption(rawElements.dividerStyle, VALID_DIVIDER_STYLES),
      dividerThicknessPx: rawThickness,
      bulletStyle: pickValidOption(rawElements.bulletStyle, VALID_BULLET_STYLES),
    },
    photo: {
      size: pickValidOption(rawPhoto.size, VALID_PHOTO_SIZES),
      shape: pickValidOption(rawPhoto.shape, VALID_PHOTO_SHAPES),
    },
  };

  // Detect whether any setting differs from pure template defaults
  const isCustomized = JSON.stringify(normalized) !== JSON.stringify(defaults);

  return {
    customization: normalized,
    warnings,
    isCustomized,
  };
}

/**
 * Independent website UI appearance preferences (strictly isolated from resume/PDF styling).
 */
export const DEFAULT_WEBSITE_PREFERENCES = {
  density: 'comfortable', // 'comfortable' | 'compact'
  textSize: 'default', // 'small' | 'default' | 'large'
  reducedMotion: false,
};

export function validateWebsitePreferences(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_WEBSITE_PREFERENCES };
  }
  return {
    density: raw.density === 'compact' ? 'compact' : 'comfortable',
    textSize:
      raw.textSize === 'small' || raw.textSize === 'large'
        ? raw.textSize
        : 'default',
    reducedMotion: Boolean(raw.reducedMotion),
  };
}
