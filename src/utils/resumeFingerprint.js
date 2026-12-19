import { ATS_SCORING_VERSION } from '../data/atsScoringRules.js';
import { validateAndNormalizeCustomization } from './customizationValidation.js';

function fnv1aHash(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Produces a stable, deterministic fingerprint strictly from analysis-relevant
 * resume content, visibility flags, template selection, and normalized resume customization.
 * Unrelated UI states (zoom, scroll, fullscreen, active page, websitePreferences) are excluded.
 */
export function computeResumeContentFingerprint(resume, selectedTemplateId) {
  const pi = resume?.personalInformation || {};
  const normCustom = validateAndNormalizeCustomization(resume?.customization).customization;
  const payload = {
    scoringVersion: ATS_SCORING_VERSION,
    selectedTemplateId: selectedTemplateId || resume?.selectedTemplateId || null,
    selectedIntroductionType:
      resume?.selectedIntroductionType || 'Professional Summary',
    professionalSummary: resume?.professionalSummary || '',
    careerObjective: resume?.careerObjective || '',
    personalInformation: {
      fullName: pi.fullName || '',
      professionalTitle: pi.professionalTitle || '',
      email: pi.email || '',
      phone: pi.phone || '',
      city: pi.city || '',
      state: pi.state || '',
      country: pi.country || '',
      linkedin: pi.linkedin || '',
      github: pi.github || '',
      portfolio: pi.portfolio || '',
      includePhoto: Boolean(pi.includePhoto),
      hasPhoto: Boolean(pi.profilePhoto),
    },
    education: Array.isArray(resume?.education) ? resume.education : [],
    workExperience: Array.isArray(resume?.workExperience)
      ? resume.workExperience
      : [],
    skills: resume?.skills || {},
    projects: Array.isArray(resume?.projects) ? resume.projects : [],
    certifications: Array.isArray(resume?.certifications)
      ? resume.certifications
      : [],
    skippedSections: resume?.skippedSections || {},
    customization: normCustom,
  };

  return `res_${fnv1aHash(JSON.stringify(payload))}`;
}

/**
 * Combines resume content fingerprint with the current normalized job description
 * and target role so editing the JD also marks in-memory analysis results outdated.
 */
export function computeFullAnalysisFingerprint({
  resume,
  selectedTemplateId,
  jobDescription = '',
  targetJobRole = '',
}) {
  const contentFp = computeResumeContentFingerprint(resume, selectedTemplateId);
  const jdNormalized =
    typeof jobDescription === 'string'
      ? jobDescription.trim().replace(/\s+/g, ' ').toLowerCase()
      : '';
  const roleNormalized =
    typeof targetJobRole === 'string' ? targetJobRole.trim().toLowerCase() : '';
  const jdHash = fnv1aHash(`${roleNormalized}::${jdNormalized}`);

  return {
    resumeFingerprint: contentFp,
    jobDescriptionHash: jdHash,
    fullFingerprint: `${contentFp}_${jdHash}`,
  };
}
