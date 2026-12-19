import { DEFAULT_TEMPLATE_ID, isValidTemplateId } from '../data/resumeTemplates.js';
import {
  RESUME_FONT_MAP,
  TEMPLATE_STYLE_BASELINES,
} from '../data/resumeStylePresets.js';
import { validateAndNormalizeCustomization } from './customizationValidation.js';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  MM_TO_PX,
  formatMm,
  ptToPx,
} from './documentUnitConversion.js';

/**
 * Module 14 – Centralized Resume Style Resolver
 *
 * Computes resolved HTML preview styles, CSS variables, PDF styling tokens,
 * and honest template-compatibility notices from `resume.customization` + `templateId`.
 * Guarantees pure #FFFFFF document background and #000000 typography at all times.
 */

const PHOTO_PX_BY_SIZE = {
  small: 44,
  medium: 58,
  large: 74,
};

const PHOTO_PT_BY_SIZE = {
  small: 38,
  medium: 48,
  large: 60,
};

/**
 * Formats a section heading string cleanly without mutating user-entered data text
 * (e.g., preserves `C++`, `JavaScript`, `HTML` in body sections untouched).
 */
export function formatSectionHeadingLabel(label, headingCase = 'uppercase') {
  const safe = typeof label === 'string' ? label : '';
  if (!safe) return '';
  if (headingCase === 'uppercase') return safe.toUpperCase();
  if (headingCase === 'titlecase') {
    return safe.replace(/\w\S*/g, (word) => {
      const lower = word.toLowerCase();
      if (lower === 'and' || lower === '&') return lower;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    });
  }
  return safe.toUpperCase();
}

/**
 * Returns the bullet prefix symbol for HTML/PDF list rendering.
 */
export function getBulletMarker(bulletStyle, index = 0) {
  if (bulletStyle === 'hyphen') return '-';
  if (bulletStyle === 'numbered') return `${index + 1}.`;
  return '•';
}

/**
 * Resolves final typography, spacing, margins, dividers, bullets, and photo styling
 * shared across Browser Preview, A4 Pagination, Browser Print, and PDF Export.
 */
export function resolveResumeStyles({
  customization,
  templateId,
  personalInformation = null,
} = {}) {
  const safeTemplateId =
    templateId && isValidTemplateId(templateId) ? templateId : DEFAULT_TEMPLATE_ID;
  const baseline =
    TEMPLATE_STYLE_BASELINES[safeTemplateId] ||
    TEMPLATE_STYLE_BASELINES[DEFAULT_TEMPLATE_ID];

  const { customization: norm, warnings: validationWarnings, isCustomized } =
    validateAndNormalizeCustomization(customization);

  const conflictWarnings = [...validationWarnings];

  // 1. Font families
  const bodyFontId =
    norm.typography.bodyFontFamily !== 'default'
      ? norm.typography.bodyFontFamily
      : baseline.bodyFontFamily;
  const headingFontId =
    norm.typography.headingFontFamily !== 'default'
      ? norm.typography.headingFontFamily
      : baseline.headingFontFamily;

  const bodyFontDef =
    RESUME_FONT_MAP[bodyFontId] || RESUME_FONT_MAP[baseline.bodyFontFamily];
  const headingFontDef =
    RESUME_FONT_MAP[headingFontId] || RESUME_FONT_MAP[baseline.headingFontFamily];

  // 2. Sizes (pt)
  const bodySizePt =
    norm.typography.bodySizePt ?? baseline.bodySizePt;
  const headingSizePt =
    norm.typography.headingSizePt ?? baseline.headingSizePt;
  const nameSizePt =
    norm.typography.nameSizePt ?? baseline.nameSizePt;

  const headingCase =
    norm.typography.headingCase !== 'default'
      ? norm.typography.headingCase
      : baseline.headingCase;
  const headingWeight =
    norm.typography.headingWeight !== 'default'
      ? norm.typography.headingWeight
      : baseline.headingWeight;

  // 3. Alignment (respect structural layout constraints)
  let headerAlignment =
    norm.layout.headerAlignment !== 'default'
      ? norm.layout.headerAlignment
      : baseline.headerAlignment;
  let headingAlignment =
    norm.layout.headingAlignment !== 'default'
      ? norm.layout.headingAlignment
      : baseline.headingAlignment;
  const bodyAlignment =
    norm.layout.bodyAlignment !== 'default'
      ? norm.layout.bodyAlignment
      : baseline.bodyAlignment;

  if (!baseline.supportsAlignmentOverrides) {
    if (
      norm.layout.headerAlignment !== 'default' ||
      norm.layout.headingAlignment !== 'default'
    ) {
      conflictWarnings.push(
        'Header/heading alignment overrides are kept structural in Modern Two-Column layout so columns stay aligned.'
      );
      headerAlignment = baseline.headerAlignment;
      headingAlignment = baseline.headingAlignment;
    }
  }

  // 4. Spacing & Margins (mm)
  const lineHeight = norm.layout.lineHeight ?? baseline.lineHeight;
  const sectionSpacingPx =
    norm.layout.sectionSpacingPx ?? baseline.sectionSpacingPx;
  const entrySpacingPx = norm.layout.entrySpacingPx ?? baseline.entrySpacingPx;
  const paragraphSpacingPx =
    norm.layout.paragraphSpacingPx ?? baseline.paragraphSpacingPx;

  const marginsMm = {
    top: norm.layout.marginsMm.top ?? baseline.marginsMm.top,
    right: norm.layout.marginsMm.right ?? baseline.marginsMm.right,
    bottom: norm.layout.marginsMm.bottom ?? baseline.marginsMm.bottom,
    left: norm.layout.marginsMm.left ?? baseline.marginsMm.left,
  };

  // 5. Dividers & Bullets
  const dividerStyle =
    norm.elements.dividerStyle !== 'default'
      ? norm.elements.dividerStyle
      : baseline.dividerStyle;
  const dividerThicknessPx =
    norm.elements.dividerThicknessPx ?? baseline.dividerThicknessPx;
  const bulletStyle =
    norm.elements.bulletStyle !== 'default'
      ? norm.elements.bulletStyle
      : baseline.bulletStyle;

  // 6. Photo controls (strictly disabled in ATS-Oriented template)
  const photoEnabledByUser = Boolean(
    personalInformation?.includePhoto && personalInformation?.profilePhoto
  );
  const photoSupported = Boolean(baseline.supportsPhoto);
  const photoVisibleInDoc = photoEnabledByUser && photoSupported;

  if (
    !photoSupported &&
    (norm.photo.size !== 'default' || norm.photo.shape !== 'default' || photoEnabledByUser)
  ) {
    conflictWarnings.push(
      'ATS-Oriented excludes profile photographs to maintain a plain single-column structure.'
    );
  }

  const photoSize =
    norm.photo.size !== 'default' ? norm.photo.size : baseline.photoSize;
  const photoShape =
    norm.photo.shape !== 'default' ? norm.photo.shape : baseline.photoShape;

  const photoPx = PHOTO_PX_BY_SIZE[photoSize] || PHOTO_PX_BY_SIZE.medium;
  const photoPt = PHOTO_PT_BY_SIZE[photoSize] || PHOTO_PT_BY_SIZE.medium;
  const photoRadiusPx =
    photoShape === 'circular' ? 9999 : photoShape === 'rounded' ? 6 : 0;
  const photoRadiusPt =
    photoShape === 'circular' ? Math.round(photoPt / 2) : photoShape === 'rounded' ? 4 : 0;

  // 7. Derived px / pt metrics
  const bodySizePx = ptToPx(bodySizePt);
  const headingSizePx = ptToPx(headingSizePt);
  const nameSizePx = ptToPx(nameSizePt);
  const metaSizePx = Math.max(10, Math.round((bodySizePx - 1) * 100) / 100);
  const metaSizePt = Math.max(8, Math.round((bodySizePt - 0.8) * 10) / 10);

  const pageContentHeightPx =
    Math.round((A4_HEIGHT_MM - marginsMm.top - marginsMm.bottom) * MM_TO_PX * 100) /
    100;
  const pageContentWidthMm = A4_WIDTH_MM - marginsMm.left - marginsMm.right;

  // CSS Custom Properties scoped ONLY to `.tpl-customizable`
  const cssVars = {
    '--res-bg': '#FFFFFF',
    '--res-fg': '#000000',
    '--res-body-font': bodyFontDef.cssStack,
    '--res-heading-font': headingFontDef.cssStack,
    '--res-body-size': `${bodySizePt}pt`,
    '--res-meta-size': `${metaSizePt}pt`,
    '--res-heading-size': `${headingSizePt}pt`,
    '--res-name-size': `${nameSizePt}pt`,
    '--res-line-height': String(lineHeight),
    '--res-section-gap': `${sectionSpacingPx}px`,
    '--res-entry-gap': `${entrySpacingPx}px`,
    '--res-para-gap': `${paragraphSpacingPx}px`,
    '--res-pad-top': `${marginsMm.top}mm`,
    '--res-pad-right': `${marginsMm.right}mm`,
    '--res-pad-bottom': `${marginsMm.bottom}mm`,
    '--res-pad-left': `${marginsMm.left}mm`,
    '--res-header-align': headerAlignment,
    '--res-heading-align': headingAlignment,
    '--res-body-align': bodyAlignment,
    '--res-heading-transform':
      headingCase === 'uppercase' ? 'uppercase' : 'none',
    '--res-heading-weight': headingWeight === 'normal' ? '400' : '700',
    '--res-photo-size': `${photoPx}px`,
    '--res-photo-radius': `${photoRadiusPx}px`,
  };

  // Concrete tokens for PDF components (`@react-pdf/renderer`)
  const pdfTokens = {
    backgroundColor: '#FFFFFF',
    color: '#000000',
    bodyFont: bodyFontDef.pdfFont || 'Helvetica',
    headingFont: headingFontDef.pdfFont || 'Helvetica',
    bodyFontBold:
      (bodyFontDef.pdfFont || 'Helvetica') === 'Times-Roman'
        ? 'Times-Bold'
        : 'Helvetica-Bold',
    headingFontBold:
      (headingFontDef.pdfFont || 'Helvetica') === 'Times-Roman'
        ? 'Times-Bold'
        : 'Helvetica-Bold',
    bodySizePt,
    metaSizePt,
    headingSizePt,
    nameSizePt,
    lineHeight,
    sectionSpacingPt: Math.round(sectionSpacingPx * 0.75 * 10) / 10,
    entrySpacingPt: Math.round(entrySpacingPx * 0.75 * 10) / 10,
    paragraphSpacingPt: Math.round(paragraphSpacingPx * 0.75 * 10) / 10,
    paddingTop: formatMm(marginsMm.top),
    paddingRight: formatMm(marginsMm.right),
    paddingBottom: formatMm(marginsMm.bottom),
    paddingLeft: formatMm(marginsMm.left),
    marginsMm,
    headerAlignment,
    headingAlignment,
    bodyAlignment,
    headingCase,
    headingWeight,
    dividerStyle,
    dividerThicknessPt: Math.max(0.75, dividerThicknessPx * 0.75),
    bulletStyle,
    photoPt,
    photoRadiusPt,
    photoSupported,
  };

  return {
    templateId: safeTemplateId,
    baseline,
    normalization: norm,
    isCustomized,
    conflictWarnings,
    supportsPhoto: photoSupported,
    supportsAlignmentOverrides: baseline.supportsAlignmentOverrides,
    photoVisibleInDoc,
    pageContentHeightPx,
    pageContentWidthMm,
    html: {
      bodyFontId,
      headingFontId,
      bodyFontLabel: bodyFontDef.label,
      headingFontLabel: headingFontDef.label,
      bodySizePt,
      headingSizePt,
      nameSizePt,
      bodySizePx,
      metaSizePx,
      headingSizePx,
      nameSizePx,
      lineHeight,
      sectionSpacingPx,
      entrySpacingPx,
      paragraphSpacingPx,
      marginsMm,
      headerAlignment,
      headingAlignment,
      bodyAlignment,
      headingCase,
      headingWeight,
      dividerStyle,
      dividerThicknessPx,
      bulletStyle,
      photoPx,
      photoRadiusPx,
    },
    cssVars,
    pdf: pdfTokens,
    // Deterministic fingerprint signature for ATS/PDF change tracking
    exportSignature: {
      templateId: safeTemplateId,
      bodyFontId,
      headingFontId,
      bodySizePt,
      headingSizePt,
      nameSizePt,
      headingCase,
      headingWeight,
      headerAlignment,
      headingAlignment,
      bodyAlignment,
      lineHeight,
      sectionSpacingPx,
      entrySpacingPx,
      paragraphSpacingPx,
      marginsMm,
      dividerStyle,
      dividerThicknessPx,
      bulletStyle,
      photoSize: photoVisibleInDoc ? photoSize : 'omitted',
      photoShape: photoVisibleInDoc ? photoShape : 'omitted',
    },
  };
}
