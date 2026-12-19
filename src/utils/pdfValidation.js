import { getResumeReviewSummary } from './validation.js';

/**
 * Determines whether a resume contains any meaningful visible content
 * so empty PDF generation can be blocked cleanly without inserting placeholders.
 */
export function hasMeaningfulVisibleResumeContent(resume) {
  if (!resume || typeof resume !== 'object') return false;
  const pi = resume.personalInformation || {};
  const skipped = resume.skippedSections || {};

  if (
    pi.fullName?.trim() ||
    pi.email?.trim() ||
    pi.phone?.trim() ||
    pi.professionalTitle?.trim()
  ) {
    return true;
  }

  const introType = resume.selectedIntroductionType || 'Professional Summary';
  if (introType === 'Professional Summary' && resume.professionalSummary?.trim()) {
    return true;
  }
  if (introType === 'Career Objective' && resume.careerObjective?.trim()) {
    return true;
  }

  if (!skipped.education && Array.isArray(resume.education) && resume.education.length > 0) {
    return true;
  }
  if (
    !skipped.workExperience &&
    Array.isArray(resume.workExperience) &&
    resume.workExperience.length > 0
  ) {
    return true;
  }
  if (!skipped.projects && Array.isArray(resume.projects) && resume.projects.length > 0) {
    return true;
  }
  if (
    !skipped.certifications &&
    Array.isArray(resume.certifications) &&
    resume.certifications.length > 0
  ) {
    return true;
  }

  if (!skipped.skills && resume.skills) {
    const skillCount =
      (resume.skills.technicalSkills || []).length +
      (resume.skills.softSkills || []).length +
      (resume.skills.toolsAndTechnologies || []).length +
      (resume.skills.languages || []).length;
    if (skillCount > 0) return true;
  }

  return false;
}

/**
 * Validates resume content before PDF export:
 * - Blocks empty resumes (`canExport: false`)
 * - Allows incomplete drafts with explicit non-blocking warnings (`hasIncompleteWarnings`)
 * - Never treats intentionally skipped optional sections as errors
 */
export function validateResumeForPdfExport({
  resumeData,
  selectedTemplateId,
  isTemplateValid = true,
  hasUnsavedChanges = false,
}) {
  if (!resumeData || typeof resumeData !== 'object') {
    return {
      canExport: false,
      blockingError: 'Resume data is unavailable.',
      warnings: [],
      hasIncompleteWarnings: false,
    };
  }

  if (!hasMeaningfulVisibleResumeContent(resumeData)) {
    return {
      canExport: false,
      blockingError:
        'Your resume currently has no visible information to export. Add your Personal Information or at least one section before downloading a PDF.',
      warnings: [],
      hasIncompleteWarnings: false,
    };
  }

  const review = getResumeReviewSummary(resumeData, {
    selectedTemplateId,
    isTemplateValid,
    hasUnsavedChanges,
  });

  return {
    canExport: true,
    blockingError: '',
    warnings: review.warnings,
    hasIncompleteWarnings: review.warnings.length > 0,
    hasBlockingContentIssues: review.hasBlockingErrors,
  };
}
