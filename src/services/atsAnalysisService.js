import { evaluateResumeATS } from '../utils/atsScoring.js';
import { computeFullAnalysisFingerprint } from '../utils/resumeFingerprint.js';

/**
 * Local frontend ATS Analysis Service (Module 12).
 * Wraps deterministic rule-based evaluation without making any external API
 * or backend calls, and supports staleness detection via resume fingerprinting.
 */
export function runLocalATSAnalysis({
  resumeData,
  templateMeta,
  targetJobRole = '',
  jobDescription = '',
}) {
  return evaluateResumeATS({
    resume: resumeData,
    templateMeta,
    targetJobRole,
    jobDescription,
  });
}

/**
 * Determines whether a saved `atsAnalysis` record is still current relative
 * to current resume content, visibility settings, template ID, and optional JD.
 */
export function isATSAnalysisOutdated(
  savedAnalysis,
  { resumeData, selectedTemplateId, jobDescription = '', targetJobRole = '' }
) {
  if (!savedAnalysis || savedAnalysis.overallScore === null || savedAnalysis.overallScore === undefined) {
    return false;
  }

  const currentFp = computeFullAnalysisFingerprint({
    resume: resumeData,
    selectedTemplateId: selectedTemplateId ?? resumeData?.selectedTemplateId,
    jobDescription,
    targetJobRole,
  });

  if (savedAnalysis.resumeFingerprint !== currentFp.resumeFingerprint) {
    return true;
  }

  // If the user currently typed/changed a job description in memory relative to saved JD hash
  if (
    typeof jobDescription === 'string' &&
    jobDescription.trim().length > 0 &&
    savedAnalysis.fullFingerprint !== currentFp.fullFingerprint
  ) {
    return true;
  }

  return false;
}
