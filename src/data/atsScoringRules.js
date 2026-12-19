/**
 * Centralized, transparent ATS analysis scoring rules for Module 12.
 * All weights and readiness ranges are application-defined demonstration rules,
 * not official employer or third-party ATS grading standards.
 */

export const ATS_SCORING_VERSION = '1.0.0';

export const ATS_BULLET_MAX_WORDS = 40;

export const ATS_ESTIMATE_DISCLAIMER =
  'This score is an estimated resume readiness score based on predefined rules. It is not an official ATS result and does not guarantee recruitment outcomes.';

export const ATS_CATEGORY_CONFIG = [
  {
    key: 'personalInformation',
    label: 'Personal Information',
    maxPoints: 15,
    description:
      'Checks whether required contact details (valid name, email, and phone) are present in the visible resume.',
  },
  {
    key: 'sectionCompleteness',
    label: 'Resume Section Completeness',
    maxPoints: 20,
    description:
      'Proportionally evaluates active resume sections using existing entry validation rules without penalizing skipped optional sections.',
  },
  {
    key: 'skillsQualifications',
    label: 'Skills and Qualifications',
    maxPoints: 15,
    description:
      'Checks visible non-duplicate skills and supporting valid education, work experience, project, or certification entries.',
  },
  {
    key: 'contentQuality',
    label: 'Content Quality',
    maxPoints: 15,
    description:
      'Evaluates text cleanliness, whitespace consistency, bullet-point length guidelines, and consistent entry formatting.',
  },
  {
    key: 'templateStructure',
    label: 'Template Structure',
    maxPoints: 15,
    description:
      'Inspects the active template layout (single-column vs multi-column), selectable HTML text, and embedded image complexity.',
  },
  {
    key: 'keywordMatch',
    label: 'Job Description Keyword Match',
    maxPoints: 20,
    description:
      'Compares unique recognized keywords from a pasted job description against visible, non-skipped resume sections.',
  },
];

export const ATS_SCORE_RANGES = [
  {
    min: 80,
    max: 100,
    label: 'Strong Readiness',
    summary:
      'Meets most predefined completeness, formatting, structure, and keyword checks under this application’s rules.',
  },
  {
    min: 60,
    max: 79,
    label: 'Moderate Readiness',
    summary:
      'Solid foundation with specific opportunities to refine section details, formatting, or relevant keywords.',
  },
  {
    min: 40,
    max: 59,
    label: 'Needs Improvement',
    summary:
      'Several important sections, content formatting checks, or recognized keywords need attention.',
  },
  {
    min: 0,
    max: 39,
    label: 'Limited Readiness',
    summary:
      'Missing key required details or significant content gaps under the application’s readiness rules.',
  },
];

export function getScoreReadinessBand(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return null;
  }
  const rounded = Math.min(100, Math.max(0, Math.round(score)));
  return (
    ATS_SCORE_RANGES.find(
      (band) => rounded >= band.min && rounded <= band.max
    ) || ATS_SCORE_RANGES[ATS_SCORE_RANGES.length - 1]
  );
}
