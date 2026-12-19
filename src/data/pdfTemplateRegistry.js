import { DEFAULT_TEMPLATE_ID, RESUME_TEMPLATES } from './resumeTemplates';

export { DEFAULT_TEMPLATE_ID };
import ClassicProfessionalPDF from '../components/resume/pdfTemplates/ClassicProfessionalPDF';
import ModernMinimalPDF from '../components/resume/pdfTemplates/ModernMinimalPDF';
import ATSOrientedPDF from '../components/resume/pdfTemplates/ATSOrientedPDF';
import FresherGraduatePDF from '../components/resume/pdfTemplates/FresherGraduatePDF';
import ExecutiveProfessionalPDF from '../components/resume/pdfTemplates/ExecutiveProfessionalPDF';
import ModernTwoColumnPDF from '../components/resume/pdfTemplates/ModernTwoColumnPDF';

const PDF_COMPONENTS = {
  'classic-professional': {
    component: ClassicProfessionalPDF,
    pdfFont: 'Times-Roman',
    supportsPhoto: true,
    exportLimitationNote: '',
  },
  'modern-minimal': {
    component: ModernMinimalPDF,
    pdfFont: 'Helvetica',
    supportsPhoto: true,
    exportLimitationNote: '',
  },
  'ats-oriented': {
    component: ATSOrientedPDF,
    pdfFont: 'Helvetica',
    supportsPhoto: false,
    exportLimitationNote:
      'Profile photographs and clickable hyperlinks are omitted in ATS-Oriented PDF exports to preserve plain-text structure.',
  },
  'fresher-graduate': {
    component: FresherGraduatePDF,
    pdfFont: 'Helvetica',
    supportsPhoto: true,
    exportLimitationNote: '',
  },
  'executive-professional': {
    component: ExecutiveProfessionalPDF,
    pdfFont: 'Times-Roman',
    supportsPhoto: true,
    exportLimitationNote: '',
  },
  'modern-two-column': {
    component: ModernTwoColumnPDF,
    pdfFont: 'Helvetica',
    supportsPhoto: true,
    exportLimitationNote:
      'Multi-column PDFs place main column content first in text streams followed by secondary column sections. Some automated parsers read single-column layouts more predictably.',
  },
};

export const PDF_TEMPLATE_REGISTRY = RESUME_TEMPLATES.map((tpl) => {
  const pdfSpec = PDF_COMPONENTS[tpl.id] || null;
  return {
    ...tpl,
    pdfComponent: pdfSpec?.component || null,
    pdfFont: pdfSpec?.pdfFont || 'Helvetica',
    supportsPhoto: pdfSpec ? pdfSpec.supportsPhoto : false,
    exportLimitationNote: pdfSpec?.exportLimitationNote || '',
  };
});

export function isPdfTemplateSupported(templateId) {
  if (!templateId) return true; // Uses DEFAULT_TEMPLATE_ID
  return Boolean(PDF_COMPONENTS[templateId]);
}

export function getPdfTemplateDefinition(templateId) {
  const resolvedId = templateId || DEFAULT_TEMPLATE_ID;
  return (
    PDF_TEMPLATE_REGISTRY.find((entry) => entry.id === resolvedId) || null
  );
}
