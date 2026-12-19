import ClassicProfessional from '../components/resume/templates/ClassicProfessional';
import ModernMinimal from '../components/resume/templates/ModernMinimal';
import ATSOriented from '../components/resume/templates/ATSOriented';
import FresherGraduate from '../components/resume/templates/FresherGraduate';
import ExecutiveProfessional from '../components/resume/templates/ExecutiveProfessional';
import ModernTwoColumn from '../components/resume/templates/ModernTwoColumn';

export const DEFAULT_TEMPLATE_ID = 'classic-professional';

export const TEMPLATE_CATEGORY_FILTERS = [
  'All Templates',
  'Professional',
  'Modern',
  'ATS-Oriented',
  'Fresher',
  'Executive',
];

/**
 * Centralized resume template registry.
 */
export const RESUME_TEMPLATES = [
  {
    id: 'classic-professional',
    name: 'Classic Professional',
    description:
      'Traditional single-column layout with centered header, serif typography, bold uppercase headings, and thin horizontal rules.',
    categories: ['Professional', 'ATS-Oriented'],
    layoutType: 'single-column',
    supportedFeatures: ['Single Column', 'Serif Typography', 'Optional Photo'],
    restrictionsNote: '',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'workExperience',
      'education',
      'skills',
      'languages',
      'projects',
      'certifications',
    ],
    component: ClassicProfessional,
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description:
      'Clean single-column sans-serif layout with left-aligned contact header, subtle hairline dividers, and generous spacing.',
    categories: ['Modern', 'Professional'],
    layoutType: 'single-column',
    supportedFeatures: ['Single Column', 'Sans-Serif Typography', 'Optional Photo'],
    restrictionsNote: '',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'workExperience',
      'projects',
      'skills',
      'education',
      'certifications',
      'languages',
    ],
    component: ModernMinimal,
  },
  {
    id: 'ats-oriented',
    name: 'ATS-Oriented',
    description:
      'Simple plain-text single-column layout with standard section headings, no icons, no tables, and no photograph to reduce common parsing difficulties.',
    categories: ['ATS-Oriented', 'Professional', 'Fresher'],
    layoutType: 'single-column',
    supportedFeatures: ['Plain-Text Structure', 'No Photo', 'Consistent Reading Order'],
    restrictionsNote:
      'This template omits profile photographs and clickable link styling for plain-text structure. Note: No template can guarantee parsing or scores across every recruitment system.',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'skills',
      'workExperience',
      'projects',
      'education',
      'certifications',
      'languages',
    ],
    component: ATSOriented,
  },
  {
    id: 'fresher-graduate',
    name: 'Fresher / Graduate',
    description:
      'Clean single-column format prioritizing Education, Skills, Projects, and Certifications while hiding Work Experience when empty or skipped.',
    categories: ['Fresher', 'Modern'],
    layoutType: 'single-column',
    supportedFeatures: ['Education-First Order', 'Hides Empty Experience', 'Optional Photo'],
    restrictionsNote: '',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'education',
      'skills',
      'projects',
      'certifications',
      'workExperience',
      'languages',
    ],
    component: FresherGraduate,
  },
  {
    id: 'executive-professional',
    name: 'Executive Professional',
    description:
      'Formal layout with double-ruled header, prominent name and professional title, and clear visual emphasis on Summary and Experience.',
    categories: ['Executive', 'Professional'],
    layoutType: 'single-column',
    supportedFeatures: ['Double-Ruled Header', 'Strong Hierarchy', 'Optional Photo'],
    restrictionsNote: '',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'workExperience',
      'skills',
      'education',
      'projects',
      'certifications',
      'languages',
    ],
    component: ExecutiveProfessional,
  },
  {
    id: 'modern-two-column',
    name: 'Modern Two-Column',
    description:
      'Pure white two-column layout pairing Summary, Experience, and Projects in the main column with Skills, Education, and Certifications beside it.',
    categories: ['Modern', 'Executive'],
    layoutType: 'two-column',
    supportedFeatures: ['Pure White Two-Column', 'High Content Density', 'Optional Photo'],
    restrictionsNote:
      'Note: Complex multi-column layouts may be parsed less reliably by some automated recruitment systems than simple single-column layouts.',
    sectionOrder: [
      'personalInformation',
      'introduction',
      'workExperience',
      'projects',
      'skills',
      'education',
      'certifications',
      'languages',
    ],
    component: ModernTwoColumn,
  },
];

export function isValidTemplateId(templateId) {
  return RESUME_TEMPLATES.some((tpl) => tpl.id === templateId);
}

/**
 * Resolves a template definition by ID, safely falling back to Classic Professional
 * when missing or unrecognized.
 */
export function getTemplateById(templateId) {
  return (
    RESUME_TEMPLATES.find((tpl) => tpl.id === templateId) ||
    RESUME_TEMPLATES.find((tpl) => tpl.id === DEFAULT_TEMPLATE_ID) ||
    RESUME_TEMPLATES[0]
  );
}
