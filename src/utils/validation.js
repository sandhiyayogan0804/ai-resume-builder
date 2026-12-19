const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_PHOTO_EXTENSIONS = /\.(jpe?g|png)$/i;
export const MAX_PHOTO_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const UNSAFE_SCHEME_REGEX = /^\s*(javascript|data|vbscript|file):/i;

export const QUALIFICATION_OPTIONS = [
  'SSLC / 10th Standard',
  'HSC / 12th Standard',
  'Diploma',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate / PhD',
  'Other',
];

export const GRADE_TYPE_OPTIONS = [
  'Percentage',
  'CGPA',
  'GPA',
  'Letter Grade',
  'Not Applicable',
];

export const EMPLOYMENT_TYPE_OPTIONS = [
  'Full-Time',
  'Part-Time',
  'Internship',
  'Apprenticeship',
  'Freelance',
  'Contract',
  'Self-Employed',
  'Volunteer',
  'Other',
];

export const WORK_MODE_OPTIONS = ['On-Site', 'Remote', 'Hybrid'];

export const MONTH_OPTIONS = [
  { value: '01', label: 'Jan' },
  { value: '02', label: 'Feb' },
  { value: '03', label: 'Mar' },
  { value: '04', label: 'Apr' },
  { value: '05', label: 'May' },
  { value: '06', label: 'Jun' },
  { value: '07', label: 'Jul' },
  { value: '08', label: 'Aug' },
  { value: '09', label: 'Sep' },
  { value: '10', label: 'Oct' },
  { value: '11', label: 'Nov' },
  { value: '12', label: 'Dec' },
];

/**
 * Validates required Full Name without restrictive character rules.
 */
export function validateFullName(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return 'Full name is required.';
  }
  return '';
}

/**
 * Validates Email Address format (client-side syntax check only; does not verify ownership).
 */
export function validateEmail(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@example.com).';
  }
  return '';
}

/**
 * Validates required Phone Number supporting international codes and common formatting.
 * Checks digit count (7–15 digits) without claiming to verify phone ownership.
 */
export function validatePhone(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return 'Phone number is required.';
  }
  if (/[^0-9+\-().\s]/.test(trimmed)) {
    return 'Phone number may only include digits, spaces, +, -, (, ), and dots.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return 'Please enter a valid phone number containing 7 to 15 digits.';
  }
  return '';
}

/**
 * Validates an optional HTTP/HTTPS URL, rejecting unsafe schemes and
 * checking domain constraints when specified (e.g., LinkedIn, GitHub).
 */
export function validateOptionalUrl(value, { requiredDomain, label } = {}) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return '';
  }

  if (UNSAFE_SCHEME_REGEX.test(trimmed)) {
    return `${label || 'URL'} contains an unsupported or unsafe URL scheme.`;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Please enter a valid URL starting with https:// or http://.';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return `${label || 'URL'} must use http:// or https://.`;
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || !host.includes('.')) {
    return `Please enter a valid ${label || 'website'} domain.`;
  }

  if (requiredDomain) {
    const normalizedHost = host.replace(/^www\./, '');
    const domain = requiredDomain.toLowerCase();
    if (normalizedHost !== domain && !normalizedHost.endsWith(`.${domain}`)) {
      return `Please enter a valid ${label || domain} URL (e.g., https://${domain}/in/username).`;
    }
  }

  return '';
}

/**
 * Validates all personal information fields and returns { errors, isValid }.
 */
export function validatePersonalInformation(values) {
  const data = values || {};
  const errors = {
    fullName: validateFullName(data.fullName),
    email: validateEmail(data.email),
    phone: validatePhone(data.phone),
    linkedin: validateOptionalUrl(data.linkedin, {
      requiredDomain: 'linkedin.com',
      label: 'LinkedIn',
    }),
    github: validateOptionalUrl(data.github, {
      requiredDomain: 'github.com',
      label: 'GitHub',
    }),
    portfolio: validateOptionalUrl(data.portfolio, {
      label: 'Portfolio URL',
    }),
  };

  const isValid = Object.values(errors).every((msg) => !msg);
  return { errors, isValid };
}

/**
 * Calculates section completion strictly from the 3 required personal info fields:
 * Full Name, Valid Email Address, and Valid Phone Number.
 * Optional fields never reduce completion percentage.
 */
export function calculatePersonalInfoProgress(values) {
  const data = values || {};
  const checks = [
    !validateFullName(data.fullName),
    !validateEmail(data.email),
    !validatePhone(data.phone),
  ];

  const completedCount = checks.filter(Boolean).length;
  const totalRequired = checks.length;
  const percentage = Math.round((completedCount / totalRequired) * 100);

  return {
    completedCount,
    totalRequired,
    percentage,
    isCompleted: completedCount === totalRequired,
  };
}

/**
 * Validates an optional profile image file (JPG, JPEG, PNG, max 2 MB).
 */
export function validateProfilePhotoFile(file) {
  if (!file) {
    return { valid: false, error: 'No image file was selected.' };
  }

  const hasValidMime = ALLOWED_PHOTO_TYPES.includes(file.type);
  const hasValidExtension = ALLOWED_PHOTO_EXTENSIONS.test(file.name || '');

  if (!hasValidMime && !hasValidExtension) {
    return {
      valid: false,
      error: 'Only JPG, JPEG, and PNG image files are supported.',
    };
  }

  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must not exceed 2 MB.',
    };
  }

  return { valid: true, error: '' };
}

function parseFourDigitYear(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{4}$/.test(trimmed)) return null;
  const year = Number(trimmed);
  if (!Number.isInteger(year) || year < 1940 || year > 2100) return null;
  return year;
}

/**
 * Validates a single education entry and returns { errors, isValid }.
 */
export function validateEducationEntry(
  entry,
  currentYear = new Date().getFullYear()
) {
  const item = entry || {};
  const errors = {};

  if (
    typeof item.institutionName !== 'string' ||
    item.institutionName.trim().length === 0
  ) {
    errors.institutionName = 'Institution or school name is required.';
  }

  const qualification =
    typeof item.qualification === 'string' ? item.qualification.trim() : '';
  if (!qualification) {
    errors.qualification = 'Degree or qualification is required.';
  } else if (
    qualification === 'Other' &&
    (!item.customQualification || item.customQualification.trim().length === 0)
  ) {
    errors.customQualification =
      'Please specify your qualification when "Other" is selected.';
  }

  const startTrimmed =
    typeof item.startYear === 'string' ? item.startYear.trim() : '';
  const startNum = parseFourDigitYear(startTrimmed);
  if (!startTrimmed) {
    errors.startYear = 'Start year is required.';
  } else if (startNum === null) {
    errors.startYear = 'Enter a valid 4-digit year (e.g., 2021).';
  } else if (startNum > currentYear) {
    errors.startYear = `Start year cannot be in the future (after ${currentYear}).`;
  }

  if (item.currentlyStudying) {
    const expTrimmed =
      typeof item.expectedGraduationYear === 'string'
        ? item.expectedGraduationYear.trim()
        : '';
    if (expTrimmed) {
      const expNum = parseFourDigitYear(expTrimmed);
      if (expNum === null) {
        errors.expectedGraduationYear =
          'Enter a valid 4-digit expected graduation year.';
      } else if (expNum < currentYear) {
        errors.expectedGraduationYear = `Expected graduation year cannot be earlier than ${currentYear}.`;
      } else if (startNum !== null && expNum < startNum) {
        errors.expectedGraduationYear =
          'Expected graduation year cannot be earlier than the start year.';
      }
    }
  } else {
    const endTrimmed =
      typeof item.endYear === 'string' ? item.endYear.trim() : '';
    const endNum = parseFourDigitYear(endTrimmed);
    if (!endTrimmed) {
      errors.endYear =
        'End year is required for completed qualifications (or check "Currently Studying").';
    } else if (endNum === null) {
      errors.endYear = 'Enter a valid 4-digit year (e.g., 2025).';
    } else if (endNum > currentYear) {
      errors.endYear = `Completed end year cannot be later than ${currentYear}.`;
    } else if (startNum !== null && endNum < startNum) {
      errors.endYear = 'End year cannot be earlier than the start year.';
    }
  }

  const gradeType = item.gradeType || 'Not Applicable';
  const gradeValStr =
    typeof item.gradeValue === 'string' ? item.gradeValue.trim() : '';
  const gradeScaleStr =
    typeof item.gradeScale === 'string' ? item.gradeScale.trim() : '';

  if (gradeType === 'Percentage' && gradeValStr) {
    const num = Number(gradeValStr);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      errors.gradeValue = 'Percentage must be a valid number.';
    } else if (num < 0 || num > 100) {
      errors.gradeValue = 'Percentage must be between 0 and 100.';
    }
  } else if (gradeType === 'CGPA' || gradeType === 'GPA') {
    if (gradeScaleStr) {
      const scaleNum = Number(gradeScaleStr);
      if (!Number.isFinite(scaleNum) || scaleNum <= 0) {
        errors.gradeScale =
          'Grading scale must be a positive number (e.g., 10 or 4.0).';
      }
    }

    if (gradeValStr) {
      const valNum = Number(gradeValStr);
      if (!Number.isFinite(valNum) || valNum < 0) {
        errors.gradeValue = `${gradeType} must be a valid non-negative number.`;
      } else if (!gradeScaleStr) {
        errors.gradeScale = `Please enter the ${gradeType} grading scale (e.g., 10 or 4.0).`;
      } else {
        const scaleNum = Number(gradeScaleStr);
        if (Number.isFinite(scaleNum) && scaleNum > 0 && valNum > scaleNum) {
          errors.gradeValue = `${gradeType} value cannot exceed the selected scale (${scaleNum}).`;
        }
      }
    }
  }

  const isValid = Object.keys(errors).length === 0;
  return { errors, isValid };
}

/**
 * Validates an array of education entries. Returns { entryErrors, isValid }.
 */
export function validateEducationList(
  entries,
  currentYear = new Date().getFullYear()
) {
  const list = Array.isArray(entries) ? entries : [];
  const entryErrors = {};
  let allValid = true;

  for (const entry of list) {
    const res = validateEducationEntry(entry, currentYear);
    if (!res.isValid) {
      allValid = false;
    }
    entryErrors[entry.id] = res.errors;
  }

  return { entryErrors, isValid: allValid };
}

/**
 * Computes the honest Education section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getEducationSectionStatus({
  education,
  isSkipped,
  currentYear = new Date().getFullYear(),
}) {
  if (isSkipped) return 'Skipped';

  const list = Array.isArray(education) ? education : [];
  if (list.length === 0) return 'Not Started';

  const { isValid } = validateEducationList(list, currentYear);
  return isValid ? 'Completed' : 'In Progress';
}

/**
 * Parses a 'YYYY-MM' string into { year, month } or returns null if incomplete/invalid.
 */
export function parseYearMonth(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1940 || year > 2100 || month < 1 || month > 12) {
    return null;
  }
  return { year, month };
}

export function compareYearMonth(a, b) {
  if (a.year !== b.year) return a.year - b.year;
  return a.month - b.month;
}

/**
 * Formats a 'YYYY-MM' string into readable 'Mon YYYY' (e.g., 'Jun 2023').
 */
export function formatYearMonthLabel(value) {
  const parsed = parseYearMonth(value);
  if (!parsed) return '';
  const monthObj = MONTH_OPTIONS.find(
    (m) => Number(m.value) === parsed.month
  );
  return monthObj ? `${monthObj.label} ${parsed.year}` : value;
}

/**
 * Validates a single work experience entry and returns { errors, isValid }.
 * Allows overlapping dates across multiple entries (simultaneous jobs/internships).
 */
export function validateWorkExperienceEntry(entry, now = new Date()) {
  const item = entry || {};
  const errors = {};

  const currentYM = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };

  if (
    typeof item.companyName !== 'string' ||
    item.companyName.trim().length === 0
  ) {
    errors.companyName = 'Company or organization name is required.';
  }

  if (typeof item.jobTitle !== 'string' || item.jobTitle.trim().length === 0) {
    errors.jobTitle = 'Job title or designation is required.';
  }

  const empType =
    typeof item.employmentType === 'string' ? item.employmentType.trim() : '';
  if (
    empType === 'Other' &&
    (!item.customEmploymentType || item.customEmploymentType.trim().length === 0)
  ) {
    errors.customEmploymentType =
      'Please specify your employment type when "Other" is selected.';
  }

  const startParsed = parseYearMonth(item.startDate);
  if (!item.startDate || !item.startDate.replace('-', '').trim()) {
    errors.startDate = 'Start month and year are required.';
  } else if (!startParsed) {
    errors.startDate = 'Select both a valid start month and 4-digit start year.';
  } else if (compareYearMonth(startParsed, currentYM) > 0) {
    errors.startDate = 'Start date cannot be later than the current month.';
  }

  if (!item.currentlyWorking) {
    const endParsed = parseYearMonth(item.endDate);
    if (!item.endDate || !item.endDate.replace('-', '').trim()) {
      errors.endDate =
        'End month and year are required (or check "Currently Working Here").';
    } else if (!endParsed) {
      errors.endDate = 'Select both a valid end month and 4-digit end year.';
    } else if (compareYearMonth(endParsed, currentYM) > 0) {
      errors.endDate = 'End date cannot be later than the current month.';
    } else if (startParsed && compareYearMonth(endParsed, startParsed) < 0) {
      errors.endDate = 'End date cannot be earlier than the start date.';
    }
  }

  const isValid = Object.keys(errors).length === 0;
  return { errors, isValid };
}

/**
 * Validates an array of work experience entries.
 */
export function validateWorkExperienceList(entries, now = new Date()) {
  const list = Array.isArray(entries) ? entries : [];
  const entryErrors = {};
  let allValid = true;

  for (const entry of list) {
    const res = validateWorkExperienceEntry(entry, now);
    if (!res.isValid) {
      allValid = false;
    }
    entryErrors[entry.id] = res.errors;
  }

  return { entryErrors, isValid: allValid };
}

/**
 * Computes the honest Work Experience section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getWorkExperienceSectionStatus({
  workExperience,
  isSkipped,
  now = new Date(),
}) {
  if (isSkipped) return 'Skipped';

  const list = Array.isArray(workExperience) ? workExperience : [];
  if (list.length === 0) return 'Not Started';

  const { isValid } = validateWorkExperienceList(list, now);
  return isValid ? 'Completed' : 'In Progress';
}

export const SKILL_MAX_LENGTH = 50;

export const SKILL_PROFICIENCY_OPTIONS = [
  'Not Specified',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

export const LANGUAGE_PROFICIENCY_OPTIONS = [
  'Not Specified',
  'Basic',
  'Conversational',
  'Professional Working Proficiency',
  'Fluent',
  'Native / Bilingual',
];

export const SKILL_CATEGORY_KEYS = [
  'technicalSkills',
  'softSkills',
  'toolsAndTechnologies',
];

export const SKILL_CATEGORY_LABELS = {
  technicalSkills: 'Technical Skills',
  softSkills: 'Soft Skills',
  toolsAndTechnologies: 'Tools & Technologies',
};

/**
 * Validates an individual skill name (preserves C++, C#, .NET, Node.js, etc.).
 */
export function validateSkillName(
  value,
  { maxLength = SKILL_MAX_LENGTH } = {}
) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return 'Skill name cannot be empty.';
  }
  if (trimmed.length > maxLength) {
    return `Skill name must not exceed ${maxLength} characters.`;
  }
  return '';
}

/**
 * Validates optional skill proficiency level.
 */
export function validateSkillProficiency(level) {
  const val = typeof level === 'string' ? level : 'Not Specified';
  if (!SKILL_PROFICIENCY_OPTIONS.includes(val)) {
    return 'Select a valid skill proficiency level.';
  }
  return '';
}

/**
 * Validates an individual spoken/written language name.
 */
export function validateLanguageName(
  value,
  { maxLength = SKILL_MAX_LENGTH } = {}
) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return 'Language name cannot be empty.';
  }
  if (trimmed.length > maxLength) {
    return `Language name must not exceed ${maxLength} characters.`;
  }
  return '';
}

/**
 * Validates optional language proficiency level.
 */
export function validateLanguageProficiency(level) {
  const val = typeof level === 'string' ? level : 'Not Specified';
  if (!LANGUAGE_PROFICIENCY_OPTIONS.includes(val)) {
    return 'Select a valid language proficiency level.';
  }
  return '';
}

/**
 * Parses comma-separated skill names while trimming whitespace and preserving
 * meaningful symbols like C++, C#, .NET, and Node.js.
 */
export function parseCommaSeparatedNames(rawInput) {
  if (typeof rawInput !== 'string') return [];
  return rawInput
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Finds a case-insensitive duplicate skill across all 3 skill categories.
 * Returns { categoryKey, entry } or null.
 */
export function findDuplicateSkillAcrossCategories(
  skillsObj,
  candidateName,
  { excludeId } = {}
) {
  const target =
    typeof candidateName === 'string' ? candidateName.trim().toLowerCase() : '';
  if (!target || !skillsObj || typeof skillsObj !== 'object') return null;

  for (const categoryKey of SKILL_CATEGORY_KEYS) {
    const list = Array.isArray(skillsObj[categoryKey])
      ? skillsObj[categoryKey]
      : [];
    const match = list.find(
      (item) =>
        item &&
        item.id !== excludeId &&
        typeof item.name === 'string' &&
        item.name.trim().toLowerCase() === target
    );
    if (match) {
      return { categoryKey, entry: match };
    }
  }
  return null;
}

/**
 * Finds a case-insensitive duplicate language entry.
 */
export function findDuplicateLanguage(
  languages,
  candidateName,
  { excludeId } = {}
) {
  const target =
    typeof candidateName === 'string' ? candidateName.trim().toLowerCase() : '';
  if (!target || !Array.isArray(languages)) return null;

  return (
    languages.find(
      (item) =>
        item &&
        item.id !== excludeId &&
        typeof item.name === 'string' &&
        item.name.trim().toLowerCase() === target
    ) || null
  );
}

/**
 * Validates all stored skills and languages for a resume.
 */
export function validateSkillsSection(skillsObj) {
  const data = skillsObj && typeof skillsObj === 'object' ? skillsObj : {};
  const errors = [];

  for (const categoryKey of SKILL_CATEGORY_KEYS) {
    const list = Array.isArray(data[categoryKey]) ? data[categoryKey] : [];
    for (const entry of list) {
      const nameErr = validateSkillName(entry?.name);
      if (nameErr) errors.push(`${SKILL_CATEGORY_LABELS[categoryKey]}: ${nameErr}`);
      if (categoryKey !== 'softSkills') {
        const profErr = validateSkillProficiency(entry?.proficiency);
        if (profErr) {
          errors.push(`${SKILL_CATEGORY_LABELS[categoryKey]}: ${profErr}`);
        }
      }
    }
  }

  const langs = Array.isArray(data.languages) ? data.languages : [];
  for (const lang of langs) {
    const nameErr = validateLanguageName(lang?.name);
    if (nameErr) errors.push(`Languages: ${nameErr}`);
    const profErr = validateLanguageProficiency(lang?.proficiency);
    if (profErr) errors.push(`Languages: ${profErr}`);
  }

  return { errors, isValid: errors.length === 0 };
}

/**
 * Computes the honest Skills section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getSkillsSectionStatus({
  skills,
  isSkipped,
  hasPendingInvalidInput = false,
}) {
  if (isSkipped) return 'Skipped';

  const data = skills && typeof skills === 'object' ? skills : {};
  const totalCount =
    (Array.isArray(data.technicalSkills) ? data.technicalSkills.length : 0) +
    (Array.isArray(data.softSkills) ? data.softSkills.length : 0) +
    (Array.isArray(data.toolsAndTechnologies)
      ? data.toolsAndTechnologies.length
      : 0) +
    (Array.isArray(data.languages) ? data.languages.length : 0);

  if (hasPendingInvalidInput) return 'In Progress';
  if (totalCount === 0) return 'Not Started';

  const { isValid } = validateSkillsSection(data);
  return isValid ? 'Completed' : 'In Progress';
}

export const PROJECT_TYPE_OPTIONS = [
  'Academic Project',
  'Final Year Project',
  'Mini Project',
  'Personal Project',
  'Professional Project',
  'Internship Project',
  'Freelance Project',
  'Open Source Project',
  'Other',
];

export const PROJECT_STATUS_OPTIONS = [
  'Not Specified',
  'In Progress',
  'Completed',
];

/**
 * Validates a single project entry. Overlapping dates across multiple projects
 * are permitted.
 */
export function validateProjectEntry(entry, now = new Date()) {
  const item = entry || {};
  const errors = {};

  const currentYM = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };

  if (typeof item.title !== 'string' || item.title.trim().length === 0) {
    errors.title = 'Project title is required.';
  }

  const projectType =
    typeof item.projectType === 'string' ? item.projectType.trim() : '';
  if (
    projectType === 'Other' &&
    (!item.customProjectType || item.customProjectType.trim().length === 0)
  ) {
    errors.customProjectType =
      'Please specify your project type when "Other" is selected.';
  }

  const rawStart = typeof item.startDate === 'string' ? item.startDate : '';
  const hasAnyStartPart = rawStart.replace('-', '').trim().length > 0;
  let startParsed = null;
  if (hasAnyStartPart) {
    startParsed = parseYearMonth(rawStart);
    if (!startParsed) {
      errors.startDate = 'Select both a valid start month and 4-digit year.';
    } else if (compareYearMonth(startParsed, currentYM) > 0) {
      errors.startDate = 'Project start date cannot be later than the current month.';
    }
  }

  if (item.status !== 'In Progress') {
    const rawEnd = typeof item.endDate === 'string' ? item.endDate : '';
    const hasAnyEndPart = rawEnd.replace('-', '').trim().length > 0;
    if (hasAnyEndPart) {
      const endParsed = parseYearMonth(rawEnd);
      if (!endParsed) {
        errors.endDate = 'Select both a valid end month and 4-digit year.';
      } else if (compareYearMonth(endParsed, currentYM) > 0) {
        errors.endDate =
          'Project completion date cannot be later than the current month.';
      } else if (startParsed && compareYearMonth(endParsed, startParsed) < 0) {
        errors.endDate = 'Project end date cannot be earlier than the start date.';
      }
    }
  }

  const githubErr = validateOptionalUrl(item.githubUrl, {
    requiredDomain: 'github.com',
    label: 'GitHub Repository',
  });
  if (githubErr) {
    errors.githubUrl = githubErr;
  }

  const liveErr = validateOptionalUrl(item.liveUrl, {
    label: 'Live Project URL',
  });
  if (liveErr) {
    errors.liveUrl = liveErr;
  }

  const isValid = Object.keys(errors).length === 0;
  return { errors, isValid };
}

/**
 * Validates an array of project entries.
 */
export function validateProjectList(entries, now = new Date()) {
  const list = Array.isArray(entries) ? entries : [];
  const entryErrors = {};
  let allValid = true;

  for (const entry of list) {
    const res = validateProjectEntry(entry, now);
    if (!res.isValid) {
      allValid = false;
    }
    entryErrors[entry.id] = res.errors;
  }

  return { entryErrors, isValid: allValid };
}

/**
 * Computes honest Projects section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getProjectsSectionStatus({
  projects,
  isSkipped,
  now = new Date(),
}) {
  if (isSkipped) return 'Skipped';
  const list = Array.isArray(projects) ? projects : [];
  if (list.length === 0) return 'Not Started';

  const { isValid } = validateProjectList(list, now);
  return isValid ? 'Completed' : 'In Progress';
}

/**
 * Validates a single certification entry. Allows past and future expiration dates.
 */
export function validateCertificationEntry(entry, now = new Date()) {
  const item = entry || {};
  const errors = {};

  const currentYM = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };

  if (typeof item.name !== 'string' || item.name.trim().length === 0) {
    errors.name = 'Certification name is required.';
  }

  if (
    typeof item.issuingOrganization !== 'string' ||
    item.issuingOrganization.trim().length === 0
  ) {
    errors.issuingOrganization = 'Issuing organization is required.';
  }

  const rawIssue = typeof item.issueDate === 'string' ? item.issueDate : '';
  const hasAnyIssuePart = rawIssue.replace('-', '').trim().length > 0;
  let issueParsed = null;
  if (hasAnyIssuePart) {
    issueParsed = parseYearMonth(rawIssue);
    if (!issueParsed) {
      errors.issueDate = 'Select both a valid issue month and 4-digit year.';
    } else if (compareYearMonth(issueParsed, currentYM) > 0) {
      errors.issueDate = 'Issue date cannot be later than the current month.';
    }
  }

  if (!item.doesNotExpire) {
    const rawExp =
      typeof item.expirationDate === 'string' ? item.expirationDate : '';
    const hasAnyExpPart = rawExp.replace('-', '').trim().length > 0;
    if (hasAnyExpPart) {
      const expParsed = parseYearMonth(rawExp);
      if (!expParsed) {
        errors.expirationDate =
          'Select both a valid expiration month and 4-digit year.';
      } else if (issueParsed && compareYearMonth(expParsed, issueParsed) < 0) {
        errors.expirationDate =
          'Expiration date cannot be earlier than the issue date.';
      }
    }
  }

  const credUrlErr = validateOptionalUrl(item.credentialUrl, {
    label: 'Credential URL',
  });
  if (credUrlErr) {
    errors.credentialUrl = credUrlErr;
  }

  const isValid = Object.keys(errors).length === 0;
  return { errors, isValid };
}

/**
 * Validates an array of certification entries.
 */
export function validateCertificationList(entries, now = new Date()) {
  const list = Array.isArray(entries) ? entries : [];
  const entryErrors = {};
  let allValid = true;

  for (const entry of list) {
    const res = validateCertificationEntry(entry, now);
    if (!res.isValid) {
      allValid = false;
    }
    entryErrors[entry.id] = res.errors;
  }

  return { entryErrors, isValid: allValid };
}

/**
 * Returns date-based expiration status string for a certification entry:
 * 'No Expiration' | 'Expiration Not Specified' | 'Expired' | 'Not Expired'
 */
export function getCertificationExpirationStatus(entry, now = new Date()) {
  if (!entry) return 'Expiration Not Specified';
  if (entry.doesNotExpire) return 'No Expiration';

  const expParsed = parseYearMonth(entry.expirationDate);
  if (!expParsed) return 'Expiration Not Specified';

  const currentYM = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };
  return compareYearMonth(expParsed, currentYM) < 0
    ? 'Expired'
    : 'Not Expired';
}

/**
 * Computes honest Certifications section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getCertificationsSectionStatus({
  certifications,
  isSkipped,
  now = new Date(),
}) {
  if (isSkipped) return 'Skipped';
  const list = Array.isArray(certifications) ? certifications : [];
  if (list.length === 0) return 'Not Started';

  const { isValid } = validateCertificationList(list, now);
  return isValid ? 'Completed' : 'In Progress';
}

/**
 * Computes honest section status for Professional Summary / Career Objective.
 */
export function getSummarySectionStatus({
  selectedIntroductionType,
  professionalSummary,
  careerObjective,
}) {
  if (selectedIntroductionType === 'None') return 'Skipped';
  const activeText =
    selectedIntroductionType === 'Career Objective'
      ? careerObjective
      : professionalSummary;
  if (typeof activeText === 'string' && activeText.trim().length > 0) {
    return 'Completed';
  }
  return 'Not Started';
}

/**
 * Computes honest section status for AI Suggestions:
 * 'Not Started' | 'In Progress' | 'Completed' | 'Skipped'
 */
export function getAISuggestionsSectionStatus({
  isSkipped,
  hasUnsavedChanges,
  isMarkedCompleted,
  hasAcceptedOrIntro,
}) {
  if (isSkipped) return 'Skipped';
  if (hasUnsavedChanges) return 'In Progress';
  if (isMarkedCompleted) return 'Completed';
  if (hasAcceptedOrIntro) return 'In Progress';
  return 'Not Started';
}

/**
 * Computes honest Template Selection status:
 * 'Not Started' | 'In Progress' | 'Completed'
 */
export function getTemplateSectionStatus({
  selectedTemplateId,
  isMarkedCompleted,
  hasUnsavedChanges,
}) {
  if (hasUnsavedChanges) return 'In Progress';
  if (selectedTemplateId && isMarkedCompleted) return 'Completed';
  if (selectedTemplateId) return 'In Progress';
  return 'Not Started';
}

/**
 * Computes honest Live Preview & Review section status:
 * 'Not Started' | 'In Progress' | 'Completed'
 */
export function getPreviewSectionStatus({
  isMarkedCompleted,
  hasVisitedPreview,
  hasBlockingErrors,
  hasUnsavedChanges,
}) {
  if (hasUnsavedChanges || hasBlockingErrors) {
    return hasVisitedPreview || isMarkedCompleted ? 'In Progress' : 'Not Started';
  }
  if (isMarkedCompleted) return 'Completed';
  if (hasVisitedPreview) return 'In Progress';
  return 'Not Started';
}

/**
 * Runs actual cross-section validation across previously implemented resume sections.
 * Never marks optional or intentionally skipped sections as errors, and never produces ATS scores.
 */
export function getResumeReviewSummary(
  resume,
  { selectedTemplateId = null, isTemplateValid = true, hasUnsavedChanges = false } = {}
) {
  const warnings = [];
  const personal = resume?.personalInformation || {};
  const personalRes = validatePersonalInformation(personal);

  if (!personalRes.isValid) {
    const missingFields = Object.entries(personalRes.errors)
      .filter(([, msg]) => Boolean(msg))
      .map(([key]) => key);
    warnings.push({
      id: 'personal-invalid',
      sectionId: 'personal',
      sectionLabel: 'Personal Information',
      severity: 'required',
      message: `Required personal information is missing or invalid (${missingFields.join(', ')}).`,
    });
  }

  const eduSkipped = Boolean(resume?.skippedSections?.education);
  const eduList = Array.isArray(resume?.education) ? resume.education : [];
  if (!eduSkipped && eduList.length > 0) {
    const eduRes = validateEducationList(eduList);
    if (!eduRes.isValid) {
      warnings.push({
        id: 'education-invalid',
        sectionId: 'education',
        sectionLabel: 'Education',
        severity: 'entry',
        message: 'One or more education entries have incomplete required fields or invalid dates.',
      });
    }
  }

  const expSkipped = Boolean(resume?.skippedSections?.workExperience);
  const expList = Array.isArray(resume?.workExperience) ? resume.workExperience : [];
  if (!expSkipped && expList.length > 0) {
    const expRes = validateWorkExperienceList(expList);
    if (!expRes.isValid) {
      warnings.push({
        id: 'experience-invalid',
        sectionId: 'experience',
        sectionLabel: 'Work Experience',
        severity: 'entry',
        message: 'One or more work experience entries have incomplete required fields or invalid dates.',
      });
    }
  }

  const prjSkipped = Boolean(resume?.skippedSections?.projects);
  const prjList = Array.isArray(resume?.projects) ? resume.projects : [];
  if (!prjSkipped && prjList.length > 0) {
    const prjRes = validateProjectList(prjList);
    if (!prjRes.isValid) {
      warnings.push({
        id: 'projects-invalid',
        sectionId: 'projects',
        sectionLabel: 'Projects',
        severity: 'entry',
        message: 'One or more project entries are missing a required title or contain invalid links/dates.',
      });
    }
  }

  const certSkipped = Boolean(resume?.skippedSections?.certifications);
  const certList = Array.isArray(resume?.certifications) ? resume.certifications : [];
  if (!certSkipped && certList.length > 0) {
    const certRes = validateCertificationList(certList);
    if (!certRes.isValid) {
      warnings.push({
        id: 'certifications-invalid',
        sectionId: 'certifications',
        sectionLabel: 'Certifications',
        severity: 'entry',
        message: 'One or more certifications are missing a required name or issuing organization, or contain invalid dates/URLs.',
      });
    }
  }

  if (selectedTemplateId && !isTemplateValid) {
    warnings.push({
      id: 'template-invalid',
      sectionId: 'template',
      sectionLabel: 'Template Selection',
      severity: 'warning',
      message: 'The saved resume template is unavailable. Showing Classic Professional as fallback.',
    });
  }

  if (hasUnsavedChanges) {
    warnings.push({
      id: 'unsaved-changes',
      sectionId: null,
      sectionLabel: 'Unsaved Changes',
      severity: 'warning',
      message: 'Unsaved edits are currently in memory. Save Draft before leaving or finalizing.',
    });
  }

  const hasBlockingErrors = !personalRes.isValid ||
    warnings.some((w) => w.severity === 'required' || w.severity === 'entry');

  return {
    warnings,
    hasBlockingErrors,
    isPersonalValid: personalRes.isValid,
  };
}

/**
 * Computes honest ATS Score Analysis section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getATSSectionStatus({
  isSkipped,
  isMarkedCompleted,
  hasAnalysis,
  isOutdated,
  isAnalyzing,
}) {
  if (isSkipped) return 'Skipped';
  if (isAnalyzing) return 'In Progress';
  if (isOutdated && hasAnalysis) return 'In Progress';
  if (hasAnalysis && isMarkedCompleted && !isOutdated) return 'Completed';
  if (hasAnalysis) return 'In Progress';
  return 'Not Started';
}

/**
 * Computes honest PDF Download section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getPdfDownloadSectionStatus({
  isSkipped,
  isMarkedCompleted,
  hasGeneratedPdf,
  isExportOutdated,
  isGenerating = false,
  hasExportError = false,
}) {
  if (isSkipped) return 'Skipped';
  if (isGenerating || hasExportError) return 'In Progress';
  if (isExportOutdated && hasGeneratedPdf) return 'In Progress';
  if (hasGeneratedPdf && isMarkedCompleted && !isExportOutdated) return 'Completed';
  if (hasGeneratedPdf) return 'In Progress';
  return 'Not Started';
}

/**
 * Computes honest Theme Customization section status:
 * 'Skipped' | 'Not Started' | 'In Progress' | 'Completed'
 */
export function getCustomizationSectionStatus({
  isSkipped = false,
  isMarkedCompleted = false,
  isCustomized = false,
  hasUnsavedChanges = false,
}) {
  if (isSkipped) return 'Skipped';
  if (hasUnsavedChanges) return 'In Progress';
  if (isMarkedCompleted) return 'Completed';
  if (isCustomized) return 'In Progress';
  return 'Not Started';
}



