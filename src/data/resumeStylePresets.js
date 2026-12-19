/**
 * Module 14 – Resume Style Presets, Template Defaults & Supported Typography Registry
 *
 * Strict Document Palette Rules:
 * - Every preset enforces pure black (#000000) text and pure white (#FFFFFF) backgrounds.
 * - Zero color pickers, zero colored headings, zero colored sidebars inside resume docs.
 * - Built-in @react-pdf/renderer Type-1 fonts only (Helvetica / Times-Roman) to remain
 *   100% offline/zero-network reliable, with clear HTML CSS stack + PDF font mapping notes.
 */

export const RESUME_FONT_OPTIONS = [
  {
    id: 'default',
    label: 'Template Default',
    category: 'default',
    cssStack: null, // Inherits template baseline
    pdfFont: null,
    pdfNote: 'Uses the selected template’s native serif or sans-serif typeface.',
    atsFriendly: true,
  },
  {
    id: 'helvetica',
    label: 'Helvetica',
    category: 'sans-serif',
    cssStack: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    pdfFont: 'Helvetica',
    pdfNote: 'Exact built-in Helvetica font in both browser preview and PDF.',
    atsFriendly: true,
  },
  {
    id: 'arial',
    label: 'Arial',
    category: 'sans-serif',
    cssStack: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
    pdfFont: 'Helvetica',
    pdfNote: 'Uses Arial in browser preview; maps to Helvetica in built-in PDF engine.',
    atsFriendly: true,
  },
  {
    id: 'calibri',
    label: 'Calibri',
    category: 'sans-serif',
    cssStack: 'Calibri, "Segoe UI", Arial, sans-serif',
    pdfFont: 'Helvetica',
    pdfNote: 'Uses Calibri/sans-serif in preview; maps to Helvetica in built-in PDF engine.',
    atsFriendly: true,
  },
  {
    id: 'times-roman',
    label: 'Times-Roman',
    category: 'serif',
    cssStack: '"Times New Roman", Times, Georgia, serif',
    pdfFont: 'Times-Roman',
    pdfNote: 'Exact built-in Times-Roman font in both browser preview and PDF.',
    atsFriendly: true,
  },
  {
    id: 'times-new-roman',
    label: 'Times New Roman',
    category: 'serif',
    cssStack: '"Times New Roman", Times, serif',
    pdfFont: 'Times-Roman',
    pdfNote: 'Uses Times New Roman in preview; maps to built-in Times-Roman in PDF.',
    atsFriendly: true,
  },
  {
    id: 'georgia',
    label: 'Georgia',
    category: 'serif',
    cssStack: 'Georgia, "Times New Roman", Times, serif',
    pdfFont: 'Times-Roman',
    pdfNote: 'Uses Georgia in preview; maps to built-in Times-Roman serif in PDF.',
    atsFriendly: true,
  },
];

export const RESUME_FONT_MAP = Object.fromEntries(
  RESUME_FONT_OPTIONS.map((f) => [f.id, f])
);

/**
 * Per-template baseline styling matching the exact visual specs of Modules 10–13.
 * Used as the clean inheritance layer when a customization field is `default` or `null`.
 */
export const TEMPLATE_STYLE_BASELINES = {
  'classic-professional': {
    bodyFontFamily: 'georgia',
    headingFontFamily: 'georgia',
    nameSizePt: 18,
    headingSizePt: 10.5,
    bodySizePt: 10,
    lineHeight: 1.4,
    sectionSpacingPx: 14,
    entrySpacingPx: 8,
    paragraphSpacingPx: 4,
    marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
    headerAlignment: 'center',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'solid',
    dividerThicknessPx: 1,
    bulletStyle: 'disc',
    photoSize: 'medium',
    photoShape: 'rounded',
    supportsAlignmentOverrides: true,
    supportsPhoto: true,
    columnLayout: 'single-column',
  },
  'modern-minimal': {
    bodyFontFamily: 'calibri',
    headingFontFamily: 'calibri',
    nameSizePt: 19,
    headingSizePt: 10.5,
    bodySizePt: 10,
    lineHeight: 1.42,
    sectionSpacingPx: 14,
    entrySpacingPx: 8,
    paragraphSpacingPx: 4,
    marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
    headerAlignment: 'left',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'thin',
    dividerThicknessPx: 1,
    bulletStyle: 'disc',
    photoSize: 'medium',
    photoShape: 'rounded',
    supportsAlignmentOverrides: true,
    supportsPhoto: true,
    columnLayout: 'single-column',
  },
  'ats-oriented': {
    bodyFontFamily: 'arial',
    headingFontFamily: 'arial',
    nameSizePt: 16,
    headingSizePt: 10.5,
    bodySizePt: 10,
    lineHeight: 1.38,
    sectionSpacingPx: 12,
    entrySpacingPx: 7,
    paragraphSpacingPx: 4,
    marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
    headerAlignment: 'left',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'solid',
    dividerThicknessPx: 1,
    bulletStyle: 'hyphen',
    photoSize: 'medium',
    photoShape: 'square',
    supportsAlignmentOverrides: true,
    supportsPhoto: false, // ATS-Oriented strictly omits photographs
    columnLayout: 'single-column',
  },
  'fresher-graduate': {
    bodyFontFamily: 'calibri',
    headingFontFamily: 'calibri',
    nameSizePt: 18,
    headingSizePt: 10.5,
    bodySizePt: 10,
    lineHeight: 1.4,
    sectionSpacingPx: 13,
    entrySpacingPx: 7,
    paragraphSpacingPx: 4,
    marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
    headerAlignment: 'left',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'solid',
    dividerThicknessPx: 1,
    bulletStyle: 'disc',
    photoSize: 'medium',
    photoShape: 'rounded',
    supportsAlignmentOverrides: true,
    supportsPhoto: true,
    columnLayout: 'single-column',
  },
  'executive-professional': {
    bodyFontFamily: 'georgia',
    headingFontFamily: 'georgia',
    nameSizePt: 20,
    headingSizePt: 11,
    bodySizePt: 10,
    lineHeight: 1.42,
    sectionSpacingPx: 15,
    entrySpacingPx: 9,
    paragraphSpacingPx: 4,
    marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
    headerAlignment: 'left',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'double',
    dividerThicknessPx: 2,
    bulletStyle: 'disc',
    photoSize: 'medium',
    photoShape: 'rounded',
    supportsAlignmentOverrides: true,
    supportsPhoto: true,
    columnLayout: 'single-column',
  },
  'modern-two-column': {
    bodyFontFamily: 'calibri',
    headingFontFamily: 'calibri',
    nameSizePt: 18,
    headingSizePt: 10,
    bodySizePt: 9.5,
    lineHeight: 1.38,
    sectionSpacingPx: 12,
    entrySpacingPx: 7,
    paragraphSpacingPx: 3.5,
    marginsMm: { top: 14, right: 14, bottom: 14, left: 14 },
    headerAlignment: 'left',
    headingAlignment: 'left',
    bodyAlignment: 'left',
    headingCase: 'uppercase',
    headingWeight: 'bold',
    dividerStyle: 'solid',
    dividerThicknessPx: 1,
    bulletStyle: 'disc',
    photoSize: 'medium',
    photoShape: 'rounded',
    supportsAlignmentOverrides: false, // Multi-column header placement is structural
    supportsPhoto: true,
    columnLayout: 'two-column',
  },
};

/**
 * Six pure black-and-white style presets.
 * Applying a preset NEVER alters `selectedTemplateId` or stored user content.
 */
export const RESUME_STYLE_PRESETS = [
  {
    id: 'template-default',
    name: 'Template Default',
    badge: 'Inherited',
    description:
      'Uses the selected template’s original typography, alignment, dividers, and spacing.',
    overrides: null, // Signals pure template inheritance
  },
  {
    id: 'classic-professional',
    name: 'Classic Serif',
    badge: 'Traditional',
    description:
      'Centered header with Georgia / Times-Roman serif typography, uppercase headings, and solid black rules.',
    overrides: {
      typography: {
        bodyFontFamily: 'georgia',
        headingFontFamily: 'georgia',
        nameSizePt: 18,
        headingSizePt: 11,
        bodySizePt: 10,
        headingCase: 'uppercase',
        headingWeight: 'bold',
      },
      layout: {
        headerAlignment: 'center',
        headingAlignment: 'left',
        bodyAlignment: 'left',
        lineHeight: 1.4,
        sectionSpacingPx: 14,
        entrySpacingPx: 8,
        paragraphSpacingPx: 4,
        marginsMm: { top: 16, right: 16, bottom: 16, left: 16 },
      },
      elements: {
        dividerStyle: 'solid',
        dividerThicknessPx: 1,
        bulletStyle: 'disc',
      },
    },
  },
  {
    id: 'modern-minimal',
    name: 'Modern Sans',
    badge: 'Clean',
    description:
      'Left-aligned header with crisp Helvetica sans-serif typography, balanced whitespace, and thin rules.',
    overrides: {
      typography: {
        bodyFontFamily: 'helvetica',
        headingFontFamily: 'helvetica',
        nameSizePt: 19,
        headingSizePt: 10.5,
        bodySizePt: 10,
        headingCase: 'titlecase',
        headingWeight: 'bold',
      },
      layout: {
        headerAlignment: 'left',
        headingAlignment: 'left',
        bodyAlignment: 'left',
        lineHeight: 1.45,
        sectionSpacingPx: 15,
        entrySpacingPx: 8,
        paragraphSpacingPx: 4,
        marginsMm: { top: 16, right: 16, bottom: 16, left: 16 },
      },
      elements: {
        dividerStyle: 'thin',
        dividerThicknessPx: 1,
        bulletStyle: 'disc',
      },
    },
  },
  {
    id: 'compact-professional',
    name: 'Compact Professional',
    badge: 'High Density',
    description:
      'Tighter line spacing, compact margins (12mm), and concise spacing to fit rich content on fewer pages.',
    overrides: {
      typography: {
        bodyFontFamily: 'arial',
        headingFontFamily: 'arial',
        nameSizePt: 16.5,
        headingSizePt: 10,
        bodySizePt: 9.5,
        headingCase: 'uppercase',
        headingWeight: 'bold',
      },
      layout: {
        headerAlignment: 'left',
        headingAlignment: 'left',
        bodyAlignment: 'left',
        lineHeight: 1.25,
        sectionSpacingPx: 9,
        entrySpacingPx: 5,
        paragraphSpacingPx: 3,
        marginsMm: { top: 12, right: 12, bottom: 12, left: 12 },
      },
      elements: {
        dividerStyle: 'thin',
        dividerThicknessPx: 1,
        bulletStyle: 'hyphen',
      },
    },
  },
  {
    id: 'spacious-professional',
    name: 'Spacious Executive',
    badge: 'Airy',
    description:
      'Generous 20mm margins, relaxed line spacing (1.55), larger name hierarchy, and double section rules.',
    overrides: {
      typography: {
        bodyFontFamily: 'times-new-roman',
        headingFontFamily: 'times-new-roman',
        nameSizePt: 21,
        headingSizePt: 11.5,
        bodySizePt: 10.5,
        headingCase: 'uppercase',
        headingWeight: 'bold',
      },
      layout: {
        headerAlignment: 'left',
        headingAlignment: 'left',
        bodyAlignment: 'left',
        lineHeight: 1.55,
        sectionSpacingPx: 18,
        entrySpacingPx: 10,
        paragraphSpacingPx: 6,
        marginsMm: { top: 20, right: 20, bottom: 20, left: 20 },
      },
      elements: {
        dividerStyle: 'double',
        dividerThicknessPx: 2,
        bulletStyle: 'disc',
      },
    },
  },
  {
    id: 'ats-oriented-style',
    name: 'Plain Text / ATS Friendly',
    badge: 'Structured',
    description:
      'Left-aligned Arial/Helvetica typography, standard uppercase section headings, hyphen bullets, and zero embellishments.',
    overrides: {
      typography: {
        bodyFontFamily: 'arial',
        headingFontFamily: 'arial',
        nameSizePt: 17,
        headingSizePt: 10.5,
        bodySizePt: 10,
        headingCase: 'uppercase',
        headingWeight: 'bold',
      },
      layout: {
        headerAlignment: 'left',
        headingAlignment: 'left',
        bodyAlignment: 'left',
        lineHeight: 1.38,
        sectionSpacingPx: 12,
        entrySpacingPx: 7,
        paragraphSpacingPx: 4,
        marginsMm: { top: 15, right: 15, bottom: 15, left: 15 },
      },
      elements: {
        dividerStyle: 'solid',
        dividerThicknessPx: 1,
        bulletStyle: 'hyphen',
      },
    },
  },
];

export function getStylePresetById(presetId) {
  return (
    RESUME_STYLE_PRESETS.find((preset) => preset.id === presetId) ||
    RESUME_STYLE_PRESETS[0]
  );
}
