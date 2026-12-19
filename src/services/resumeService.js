import {
  createDefaultCustomization,
  validateAndNormalizeCustomization,
  DEFAULT_WEBSITE_PREFERENCES,
  validateWebsitePreferences,
} from '../utils/customizationValidation.js';

const RESUMES_STORAGE_KEY = 'ai_resume_builder_resumes';
const WEBSITE_PREFS_STORAGE_KEY = 'ai_resume_builder_website_prefs_v1';

/**
 * Safely reads resume records from Local Storage without overwriting valid data
 * or throwing on missing/corrupted JSON.
 */
function readAllResumesSafe() {
  try {
    const raw = localStorage.getItem(RESUMES_STORAGE_KEY);
    if (!raw) return { ok: true, records: [] };

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ok: false, records: [], error: 'Stored resume data format is invalid.' };
    }

    const validRecords = parsed.filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.userId === 'string'
    );

    return { ok: true, records: validRecords };
  } catch {
    return {
      ok: false,
      records: [],
      error: 'Unable to read saved resumes from Local Storage.',
    };
  }
}

/**
 * Safely writes the resume list to Local Storage, catching QuotaExceededError
 * and storage errors cleanly.
 */
function writeAllResumesSafe(records) {
  try {
    localStorage.setItem(RESUMES_STORAGE_KEY, JSON.stringify(records));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED';
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Local Storage capacity exceeded (likely due to image size). Remove or compress the photo and try again.'
        : 'Unable to persist resume data to browser Local Storage.',
    };
  }
}

function generateEntryId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Returns a clean empty personalInformation object, optionally prefilled
 * from the registered demo user profile for brand-new records.
 */
export function createEmptyPersonalInformation(prefill = {}) {
  return {
    fullName: typeof prefill.fullName === 'string' ? prefill.fullName : '',
    professionalTitle: '',
    email: typeof prefill.email === 'string' ? prefill.email : '',
    phone: '',
    city: '',
    state: '',
    country: '',
    linkedin: '',
    github: '',
    portfolio: '',
    profilePhoto: null,
    includePhoto: false,
  };
}

/**
 * Sanitizes a personalInformation object when loading or saving.
 */
export function normalizePersonalInformation(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    fullName: typeof source.fullName === 'string' ? source.fullName : '',
    professionalTitle:
      typeof source.professionalTitle === 'string'
        ? source.professionalTitle.trim()
        : '',
    email: typeof source.email === 'string' ? source.email : '',
    phone: typeof source.phone === 'string' ? source.phone : '',
    city: typeof source.city === 'string' ? source.city : '',
    state: typeof source.state === 'string' ? source.state : '',
    country: typeof source.country === 'string' ? source.country : '',
    linkedin: typeof source.linkedin === 'string' ? source.linkedin : '',
    github: typeof source.github === 'string' ? source.github : '',
    portfolio: typeof source.portfolio === 'string' ? source.portfolio : '',
    profilePhoto:
      typeof source.profilePhoto === 'string' ? source.profilePhoto : null,
    includePhoto: Boolean(source.includePhoto),
  };
}

/**
 * Creates a new empty education entry with a unique identifier.
 */
export function createEmptyEducationEntry() {
  return {
    id: generateEntryId('edu'),
    institutionName: '',
    qualification: '',
    customQualification: '',
    universityOrBoard: '',
    fieldOfStudy: '',
    location: '',
    startYear: '',
    endYear: '',
    currentlyStudying: false,
    expectedGraduationYear: '',
    gradeType: 'Not Applicable',
    gradeValue: '',
    gradeScale: '',
    achievements: '',
  };
}

/**
 * Normalizes a single education entry safely.
 */
export function normalizeEducationEntry(input) {
  const source = input && typeof input === 'object' ? input : {};
  const id =
    typeof source.id === 'string' && source.id.trim()
      ? source.id
      : generateEntryId('edu');

  const gradeType =
    typeof source.gradeType === 'string' && source.gradeType
      ? source.gradeType
      : 'Not Applicable';

  const currentlyStudying = Boolean(source.currentlyStudying);

  return {
    id,
    institutionName:
      typeof source.institutionName === 'string' ? source.institutionName : '',
    qualification:
      typeof source.qualification === 'string' ? source.qualification : '',
    customQualification:
      typeof source.customQualification === 'string'
        ? source.customQualification
        : '',
    universityOrBoard:
      typeof source.universityOrBoard === 'string'
        ? source.universityOrBoard
        : '',
    fieldOfStudy:
      typeof source.fieldOfStudy === 'string' ? source.fieldOfStudy : '',
    location: typeof source.location === 'string' ? source.location : '',
    startYear: typeof source.startYear === 'string' ? source.startYear : '',
    endYear: currentlyStudying
      ? ''
      : typeof source.endYear === 'string'
        ? source.endYear
        : '',
    currentlyStudying,
    expectedGraduationYear: currentlyStudying
      ? typeof source.expectedGraduationYear === 'string'
        ? source.expectedGraduationYear
        : ''
      : '',
    gradeType,
    gradeValue:
      gradeType === 'Not Applicable'
        ? ''
        : typeof source.gradeValue === 'string'
          ? source.gradeValue
          : '',
    gradeScale:
      gradeType === 'CGPA' || gradeType === 'GPA'
        ? typeof source.gradeScale === 'string'
          ? source.gradeScale
          : ''
        : '',
    achievements:
      typeof source.achievements === 'string' ? source.achievements : '',
  };
}

/**
 * Normalizes an education array safely.
 */
export function normalizeEducationList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeEducationEntry);
}

/**
 * Creates a new empty work experience entry with a unique identifier.
 */
export function createEmptyWorkExperienceEntry() {
  return {
    id: generateEntryId('exp'),
    companyName: '',
    jobTitle: '',
    employmentType: '',
    customEmploymentType: '',
    department: '',
    location: '',
    workMode: '',
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    responsibilities: [],
    achievements: [],
    technologies: '',
  };
}

/**
 * Normalizes an array of user-entered bullet points, trimming whitespace on save
 * while preserving order (or optionally preserving blank editing slots when keepEmpty=true).
 */
function normalizeBulletArray(input, { keepEmpty = false } = {}) {
  if (!Array.isArray(input)) return [];
  const mapped = input.map((item) => (typeof item === 'string' ? item : ''));
  if (keepEmpty) return mapped;
  return mapped.map((line) => line.trim()).filter(Boolean);
}

/**
 * Normalizes a single work experience entry safely.
 */
export function normalizeWorkExperienceEntry(input, options = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const id =
    typeof source.id === 'string' && source.id.trim()
      ? source.id
      : generateEntryId('exp');

  return {
    id,
    companyName:
      typeof source.companyName === 'string' ? source.companyName : '',
    jobTitle: typeof source.jobTitle === 'string' ? source.jobTitle : '',
    employmentType:
      typeof source.employmentType === 'string' ? source.employmentType : '',
    customEmploymentType:
      source.employmentType === 'Other' &&
      typeof source.customEmploymentType === 'string'
        ? source.customEmploymentType
        : '',
    department: typeof source.department === 'string' ? source.department : '',
    location: typeof source.location === 'string' ? source.location : '',
    workMode: typeof source.workMode === 'string' ? source.workMode : '',
    startDate: typeof source.startDate === 'string' ? source.startDate : '',
    endDate: typeof source.endDate === 'string' ? source.endDate : '',
    currentlyWorking: Boolean(source.currentlyWorking),
    responsibilities: normalizeBulletArray(source.responsibilities, options),
    achievements: normalizeBulletArray(source.achievements, options),
    technologies:
      typeof source.technologies === 'string' ? source.technologies : '',
  };
}

/**
 * Normalizes a work experience list safely.
 */
export function normalizeWorkExperienceList(list, options = {}) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => normalizeWorkExperienceEntry(item, options));
}

const VALID_SKILL_PROFICIENCIES = [
  'Not Specified',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
];

const VALID_LANGUAGE_PROFICIENCIES = [
  'Not Specified',
  'Basic',
  'Conversational',
  'Professional Working Proficiency',
  'Fluent',
  'Native / Bilingual',
];

/**
 * Creates a clean empty skills object.
 */
export function createEmptySkillsData() {
  return {
    technicalSkills: [],
    softSkills: [],
    toolsAndTechnologies: [],
    languages: [],
    showProficiency: false,
  };
}

/**
 * Creates a new skill entry with a unique identifier.
 */
export function createSkillEntry({
  name,
  proficiency = 'Not Specified',
  includeProficiency = true,
}) {
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const entry = {
    id: generateEntryId('skl'),
    name: trimmedName,
  };
  if (includeProficiency) {
    entry.proficiency = VALID_SKILL_PROFICIENCIES.includes(proficiency)
      ? proficiency
      : 'Not Specified';
  }
  return entry;
}

/**
 * Creates a new language entry with a unique identifier.
 */
export function createLanguageEntry({ name, proficiency = 'Not Specified' }) {
  return {
    id: generateEntryId('lng'),
    name: typeof name === 'string' ? name.trim() : '',
    proficiency: VALID_LANGUAGE_PROFICIENCIES.includes(proficiency)
      ? proficiency
      : 'Not Specified',
  };
}

function normalizeSkillArray(list, { includeProficiency }) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const normalized = {
        id:
          typeof item.id === 'string' && item.id.trim()
            ? item.id
            : generateEntryId('skl'),
        name: typeof item.name === 'string' ? item.name.trim() : '',
      };
      if (includeProficiency) {
        normalized.proficiency = VALID_SKILL_PROFICIENCIES.includes(
          item.proficiency
        )
          ? item.proficiency
          : 'Not Specified';
      }
      return normalized;
    })
    .filter((item) => item.name.length > 0);
}

function normalizeLanguageArray(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id
          : generateEntryId('lng'),
      name: typeof item.name === 'string' ? item.name.trim() : '',
      proficiency: VALID_LANGUAGE_PROFICIENCIES.includes(item.proficiency)
        ? item.proficiency
        : 'Not Specified',
    }))
    .filter((item) => item.name.length > 0);
}

/**
 * Initializes missing skill fields safely without overwriting existing valid data.
 */
export function normalizeSkillsData(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    technicalSkills: normalizeSkillArray(source.technicalSkills, {
      includeProficiency: true,
    }),
    softSkills: normalizeSkillArray(source.softSkills, {
      includeProficiency: false,
    }),
    toolsAndTechnologies: normalizeSkillArray(source.toolsAndTechnologies, {
      includeProficiency: true,
    }),
    languages: normalizeLanguageArray(source.languages),
    showProficiency: Boolean(source.showProficiency),
  };
}

const VALID_PROJECT_STATUSES = ['Not Specified', 'In Progress', 'Completed'];

/**
 * Creates a new empty project entry with a unique identifier.
 */
export function createEmptyProjectEntry() {
  return {
    id: generateEntryId('prj'),
    title: '',
    projectType: '',
    customProjectType: '',
    role: '',
    startDate: '',
    endDate: '',
    status: 'Not Specified',
    technologies: [],
    description: '',
    keyFeatures: [],
    contributions: [],
    achievements: [],
    githubUrl: '',
    liveUrl: '',
  };
}

/**
 * Normalizes a single project entry safely.
 */
export function normalizeProjectEntry(input, { keepEmptyBullets = false } = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const id =
    typeof source.id === 'string' && source.id.trim()
      ? source.id
      : generateEntryId('prj');

  const rawTech = Array.isArray(source.technologies) ? source.technologies : [];
  const seenTech = new Set();
  const technologies = [];
  for (const t of rawTech) {
    const trimmed = typeof t === 'string' ? t.trim() : '';
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seenTech.has(lower)) {
      seenTech.add(lower);
      technologies.push(trimmed);
    }
  }

  return {
    id,
    title: typeof source.title === 'string' ? source.title : '',
    projectType:
      typeof source.projectType === 'string' ? source.projectType : '',
    customProjectType:
      source.projectType === 'Other' &&
      typeof source.customProjectType === 'string'
        ? source.customProjectType
        : '',
    role: typeof source.role === 'string' ? source.role : '',
    startDate: typeof source.startDate === 'string' ? source.startDate : '',
    endDate: typeof source.endDate === 'string' ? source.endDate : '',
    status: VALID_PROJECT_STATUSES.includes(source.status)
      ? source.status
      : 'Not Specified',
    technologies,
    description:
      typeof source.description === 'string' ? source.description : '',
    keyFeatures: normalizeBulletArray(source.keyFeatures, {
      keepEmpty: keepEmptyBullets,
    }),
    contributions: normalizeBulletArray(source.contributions, {
      keepEmpty: keepEmptyBullets,
    }),
    achievements: normalizeBulletArray(source.achievements, {
      keepEmpty: keepEmptyBullets,
    }),
    githubUrl: typeof source.githubUrl === 'string' ? source.githubUrl : '',
    liveUrl: typeof source.liveUrl === 'string' ? source.liveUrl : '',
  };
}

/**
 * Normalizes an array of project entries.
 */
export function normalizeProjectList(list, options = {}) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => normalizeProjectEntry(item, options));
}

/**
 * Creates a new empty certification entry with a unique identifier.
 */
export function createEmptyCertificationEntry() {
  return {
    id: generateEntryId('crt'),
    name: '',
    issuingOrganization: '',
    issueDate: '',
    expirationDate: '',
    doesNotExpire: false,
    credentialId: '',
    credentialUrl: '',
    showCredentialId: false,
    description: '',
  };
}

/**
 * Normalizes a single certification entry safely.
 */
export function normalizeCertificationEntry(input) {
  const source = input && typeof input === 'object' ? input : {};
  const id =
    typeof source.id === 'string' && source.id.trim()
      ? source.id
      : generateEntryId('crt');

  return {
    id,
    name: typeof source.name === 'string' ? source.name : '',
    issuingOrganization:
      typeof source.issuingOrganization === 'string'
        ? source.issuingOrganization
        : '',
    issueDate: typeof source.issueDate === 'string' ? source.issueDate : '',
    expirationDate:
      typeof source.expirationDate === 'string' ? source.expirationDate : '',
    doesNotExpire: Boolean(source.doesNotExpire),
    credentialId:
      typeof source.credentialId === 'string' ? source.credentialId : '',
    credentialUrl:
      typeof source.credentialUrl === 'string' ? source.credentialUrl : '',
    showCredentialId: Boolean(source.showCredentialId),
    description:
      typeof source.description === 'string' ? source.description : '',
  };
}

/**
 * Normalizes an array of certification entries.
 */
export function normalizeCertificationList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(normalizeCertificationEntry);
}

/**
 * Creates a new Draft resume record in Local Storage associated with userId.
 */
export function createResumeDraft({ userId, title, selectedTemplateId = null }) {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) {
    return { ok: false, error: 'Resume title is required.' };
  }
  if (!userId) {
    return { ok: false, error: 'Active demo user is required to create a resume.' };
  }

  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const now = new Date().toISOString();
  const newResume = {
    id: generateEntryId('res'),
    userId,
    title: trimmedTitle,
    createdAt: now,
    updatedAt: now,
    status: 'Draft',
    selectedTemplateId:
      typeof selectedTemplateId === 'string' && selectedTemplateId.trim()
        ? selectedTemplateId
        : null,
    atsScore: null,
    atsAnalysis: null,
    lastPdfGeneratedAt: null,
    lastDownloadInitiatedAt: null,
    lastExportedTemplateId: null,
    lastExportedFileName: null,
    lastExportedFileSize: null,
    lastExportedResumeFingerprint: null,
    personalInformation: null,
    education: [],
    workExperience: [],
    skills: createEmptySkillsData(),
    projects: [],
    certifications: [],
    professionalSummary: '',
    careerObjective: '',
    selectedIntroductionType: 'Professional Summary',
    suggestionPreferences: {
      targetJobRole: '',
      careerLevel: 'Not Specified',
      careerGoal: '',
    },
    acceptedSuggestionHistory: [],
    customization: createDefaultCustomization(),
    completedSections: {
      personalInformation: false,
      education: false,
      workExperience: false,
      skills: false,
      projects: false,
      certifications: false,
      summary: false,
      aiSuggestions: false,
      template: Boolean(selectedTemplateId),
      preview: false,
      atsAnalysis: false,
      pdfDownload: false,
      theme: false,
    },
    previewVisited: false,
    skippedSections: {
      education: false,
      workExperience: false,
      skills: false,
      projects: false,
      certifications: false,
      aiSuggestions: false,
      atsAnalysis: false,
      pdfDownload: false,
      theme: false,
    },
  };

  const writeResult = writeAllResumesSafe([newResume, ...readResult.records]);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: newResume };
}

/**
 * Retrieves all resume records belonging to the specified demo userId.
 */
export function getUserResumes(userId) {
  if (!userId) return { ok: true, resumes: [] };
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, resumes: [], error: readResult.error };
  }

  const userResumes = readResult.records
    .filter((record) => record.userId === userId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return { ok: true, resumes: userResumes };
}

/**
 * Retrieves a single resume by ID and verifies demo user ownership in the UI.
 * Note: Client-side ownership checks are for demo UI isolation only.
 */
export function getResumeForUser(resumeId, userId) {
  if (!resumeId || typeof resumeId !== 'string') {
    return { status: 'not_found', error: 'Invalid resume identifier.' };
  }

  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { status: 'storage_error', error: readResult.error };
  }

  const found = readResult.records.find((record) => record.id === resumeId);
  if (!found) {
    return {
      status: 'not_found',
      error: 'The requested resume draft could not be found.',
    };
  }

  if (found.userId !== userId) {
    return {
      status: 'forbidden',
      error: 'This resume belongs to a different demo account.',
    };
  }

  const VALID_INTRO_TYPES = ['Professional Summary', 'Career Objective', 'None'];
  const hydrated = {
    ...found,
    education: Array.isArray(found.education) ? found.education : [],
    workExperience: Array.isArray(found.workExperience) ? found.workExperience : [],
    skills: normalizeSkillsData(found.skills),
    projects: Array.isArray(found.projects) ? found.projects : [],
    certifications: Array.isArray(found.certifications)
      ? found.certifications
      : [],
    professionalSummary:
      typeof found.professionalSummary === 'string'
        ? found.professionalSummary
        : '',
    careerObjective:
      typeof found.careerObjective === 'string' ? found.careerObjective : '',
    selectedIntroductionType: VALID_INTRO_TYPES.includes(
      found.selectedIntroductionType
    )
      ? found.selectedIntroductionType
      : 'Professional Summary',
    suggestionPreferences: {
      targetJobRole:
        typeof found.suggestionPreferences?.targetJobRole === 'string'
          ? found.suggestionPreferences.targetJobRole
          : '',
      careerLevel:
        typeof found.suggestionPreferences?.careerLevel === 'string'
          ? found.suggestionPreferences.careerLevel
          : 'Not Specified',
      careerGoal:
        typeof found.suggestionPreferences?.careerGoal === 'string'
          ? found.suggestionPreferences.careerGoal
          : '',
    },
    acceptedSuggestionHistory: Array.isArray(found.acceptedSuggestionHistory)
      ? found.acceptedSuggestionHistory
      : [],
    customization: validateAndNormalizeCustomization(found.customization)
      .customization,
    atsAnalysis:
      found.atsAnalysis && typeof found.atsAnalysis === 'object'
        ? found.atsAnalysis
        : null,
    lastPdfGeneratedAt: found.lastPdfGeneratedAt || null,
    lastDownloadInitiatedAt: found.lastDownloadInitiatedAt || null,
    lastExportedTemplateId: found.lastExportedTemplateId || null,
    lastExportedFileName: found.lastExportedFileName || null,
    lastExportedFileSize:
      typeof found.lastExportedFileSize === 'number'
        ? found.lastExportedFileSize
        : null,
    lastExportedResumeFingerprint:
      found.lastExportedResumeFingerprint || null,
    atsScore:
      typeof found.atsAnalysis?.overallScore === 'number'
        ? found.atsAnalysis.overallScore
        : typeof found.atsScore === 'number'
          ? found.atsScore
          : null,
    completedSections: {
      personalInformation: Boolean(found.completedSections?.personalInformation),
      education: Boolean(found.completedSections?.education),
      workExperience: Boolean(found.completedSections?.workExperience),
      skills: Boolean(found.completedSections?.skills),
      projects: Boolean(found.completedSections?.projects),
      certifications: Boolean(found.completedSections?.certifications),
      summary: Boolean(found.completedSections?.summary),
      aiSuggestions: Boolean(found.completedSections?.aiSuggestions),
      template: Boolean(found.completedSections?.template),
      preview: Boolean(found.completedSections?.preview),
      atsAnalysis: Boolean(found.completedSections?.atsAnalysis),
      pdfDownload: Boolean(found.completedSections?.pdfDownload),
      theme: Boolean(found.completedSections?.theme),
      ...(found.completedSections || {}),
    },
    previewVisited: Boolean(found.previewVisited),
    skippedSections: {
      education: Boolean(found.skippedSections?.education),
      workExperience: Boolean(found.skippedSections?.workExperience),
      skills: Boolean(found.skippedSections?.skills),
      projects: Boolean(found.skippedSections?.projects),
      certifications: Boolean(found.skippedSections?.certifications),
      aiSuggestions: Boolean(found.skippedSections?.aiSuggestions),
      atsAnalysis: Boolean(found.skippedSections?.atsAnalysis),
      pdfDownload: Boolean(found.skippedSections?.pdfDownload),
      theme: Boolean(found.skippedSections?.theme),
      ...(found.skippedSections || {}),
    },
  };

  return { status: 'ok', resume: hydrated };
}

/**
 * Updates personalInformation on an existing resume record while preserving
 * all other fields (including education and workExperience) and keeping status Draft.
 */
export function saveResumePersonalInformation({
  resumeId,
  userId,
  personalInformation,
  markPersonalInfoCompleted,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedInfo = normalizePersonalInformation(personalInformation);

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    personalInformation: normalizedInfo,
    education: Array.isArray(existing.education) ? existing.education : [],
    workExperience: Array.isArray(existing.workExperience)
      ? existing.workExperience
      : [],
    completedSections: {
      ...(existing.completedSections || {}),
      personalInformation:
        typeof markPersonalInfoCompleted === 'boolean'
          ? markPersonalInfoCompleted
          : Boolean(existing.completedSections?.personalInformation),
      preview: false,
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates the education array and education section status on an existing resume
 * while preserving personalInformation, workExperience, and all other resume fields.
 */
export function saveResumeEducation({
  resumeId,
  userId,
  education,
  educationCompleted,
  educationSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedEducation = normalizeEducationList(education);

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    education: normalizedEducation,
    workExperience: Array.isArray(existing.workExperience)
      ? existing.workExperience
      : [],
    completedSections: {
      ...(existing.completedSections || {}),
      education:
        typeof educationCompleted === 'boolean'
          ? educationCompleted
          : Boolean(existing.completedSections?.education),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      education:
        typeof educationSkipped === 'boolean'
          ? educationSkipped
          : Boolean(existing.skippedSections?.education),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates the workExperience array and section status on an existing resume
 * while preserving personalInformation, education, and all other resume fields.
 */
export function saveResumeWorkExperience({
  resumeId,
  userId,
  workExperience,
  workExperienceCompleted,
  workExperienceSkipped,
  keepEmptyBullets = false,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedExperience = normalizeWorkExperienceList(workExperience, {
    keepEmpty: keepEmptyBullets,
  });

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    education: Array.isArray(existing.education) ? existing.education : [],
    workExperience: normalizedExperience,
    completedSections: {
      ...(existing.completedSections || {}),
      workExperience:
        typeof workExperienceCompleted === 'boolean'
          ? workExperienceCompleted
          : Boolean(existing.completedSections?.workExperience),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      workExperience:
        typeof workExperienceSkipped === 'boolean'
          ? workExperienceSkipped
          : Boolean(existing.skippedSections?.workExperience),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates the skills object and section status on an existing resume
 * while preserving personalInformation, education, workExperience, and all other fields.
 */
export function saveResumeSkills({
  resumeId,
  userId,
  skills,
  skillsCompleted,
  skillsSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedSkills = normalizeSkillsData(skills);

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    education: Array.isArray(existing.education) ? existing.education : [],
    workExperience: Array.isArray(existing.workExperience)
      ? existing.workExperience
      : [],
    skills: normalizedSkills,
    completedSections: {
      ...(existing.completedSections || {}),
      skills:
        typeof skillsCompleted === 'boolean'
          ? skillsCompleted
          : Boolean(existing.completedSections?.skills),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      skills:
        typeof skillsSkipped === 'boolean'
          ? skillsSkipped
          : Boolean(existing.skippedSections?.skills),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates the projects array and independent Projects section status on an existing
 * resume while preserving all other sections and keeping overall status Draft.
 */
export function saveResumeProjects({
  resumeId,
  userId,
  projects,
  projectsCompleted,
  projectsSkipped,
  keepEmptyBullets = false,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedProjects = normalizeProjectList(projects, { keepEmptyBullets });

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    education: Array.isArray(existing.education) ? existing.education : [],
    workExperience: Array.isArray(existing.workExperience)
      ? existing.workExperience
      : [],
    skills: normalizeSkillsData(existing.skills),
    projects: normalizedProjects,
    certifications: Array.isArray(existing.certifications)
      ? existing.certifications
      : [],
    completedSections: {
      ...(existing.completedSections || {}),
      projects:
        typeof projectsCompleted === 'boolean'
          ? projectsCompleted
          : Boolean(existing.completedSections?.projects),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      projects:
        typeof projectsSkipped === 'boolean'
          ? projectsSkipped
          : Boolean(existing.skippedSections?.projects),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates the certifications array and independent Certifications section status
 * on an existing resume while preserving all other sections and keeping status Draft.
 */
export function saveResumeCertifications({
  resumeId,
  userId,
  certifications,
  certificationsCompleted,
  certificationsSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const normalizedCerts = normalizeCertificationList(certifications);

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    education: Array.isArray(existing.education) ? existing.education : [],
    workExperience: Array.isArray(existing.workExperience)
      ? existing.workExperience
      : [],
    skills: normalizeSkillsData(existing.skills),
    projects: Array.isArray(existing.projects) ? existing.projects : [],
    certifications: normalizedCerts,
    completedSections: {
      ...(existing.completedSections || {}),
      certifications:
        typeof certificationsCompleted === 'boolean'
          ? certificationsCompleted
          : Boolean(existing.completedSections?.certifications),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      certifications:
        typeof certificationsSkipped === 'boolean'
          ? certificationsSkipped
          : Boolean(existing.skippedSections?.certifications),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Updates Professional Summary, Career Objective, selectedIntroductionType,
 * suggestion preferences, accepted suggestion history, and optional updated sections
 * atomically while preserving all unrelated resume data and keeping status Draft.
 */
export function saveResumeIntroductionAndSuggestions({
  resumeId,
  userId,
  professionalSummary,
  careerObjective,
  selectedIntroductionType,
  suggestionPreferences,
  acceptedSuggestionHistory,
  workExperience,
  projects,
  skills,
  summaryCompleted,
  aiSuggestionsCompleted,
  aiSuggestionsSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const VALID_INTRO_TYPES = ['Professional Summary', 'Career Objective', 'None'];
  const now = new Date().toISOString();

  const nextIntroType = VALID_INTRO_TYPES.includes(selectedIntroductionType)
    ? selectedIntroductionType
    : VALID_INTRO_TYPES.includes(existing.selectedIntroductionType)
      ? existing.selectedIntroductionType
      : 'Professional Summary';

  const nextSummary =
    typeof professionalSummary === 'string'
      ? professionalSummary
      : typeof existing.professionalSummary === 'string'
        ? existing.professionalSummary
        : '';

  const nextObjective =
    typeof careerObjective === 'string'
      ? careerObjective
      : typeof existing.careerObjective === 'string'
        ? existing.careerObjective
        : '';

  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    professionalSummary: nextSummary,
    careerObjective: nextObjective,
    selectedIntroductionType: nextIntroType,
    suggestionPreferences: suggestionPreferences
      ? {
          targetJobRole:
            typeof suggestionPreferences.targetJobRole === 'string'
              ? suggestionPreferences.targetJobRole
              : '',
          careerLevel:
            typeof suggestionPreferences.careerLevel === 'string'
              ? suggestionPreferences.careerLevel
              : 'Not Specified',
          careerGoal:
            typeof suggestionPreferences.careerGoal === 'string'
              ? suggestionPreferences.careerGoal
              : '',
        }
      : existing.suggestionPreferences || {
          targetJobRole: '',
          careerLevel: 'Not Specified',
          careerGoal: '',
        },
    acceptedSuggestionHistory: Array.isArray(acceptedSuggestionHistory)
      ? acceptedSuggestionHistory.slice(-25)
      : Array.isArray(existing.acceptedSuggestionHistory)
        ? existing.acceptedSuggestionHistory
        : [],
    workExperience:
      workExperience !== undefined
        ? normalizeWorkExperienceList(workExperience, { keepEmpty: true })
        : Array.isArray(existing.workExperience)
          ? existing.workExperience
          : [],
    projects:
      projects !== undefined
        ? normalizeProjectList(projects, { keepEmptyBullets: true })
        : Array.isArray(existing.projects)
          ? existing.projects
          : [],
    skills:
      skills !== undefined
        ? normalizeSkillsData(skills)
        : normalizeSkillsData(existing.skills),
    completedSections: {
      ...(existing.completedSections || {}),
      summary:
        typeof summaryCompleted === 'boolean'
          ? summaryCompleted
          : Boolean(existing.completedSections?.summary),
      aiSuggestions:
        typeof aiSuggestionsCompleted === 'boolean'
          ? aiSuggestionsCompleted
          : Boolean(existing.completedSections?.aiSuggestions),
      preview: false,
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      aiSuggestions:
        typeof aiSuggestionsSkipped === 'boolean'
          ? aiSuggestionsSkipped
          : Boolean(existing.skippedSections?.aiSuggestions),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}


/**
 * Persists selectedTemplateId and Template Selection section completion status
 * on an existing resume while preserving all resume content and keeping Draft status.
 */
export function saveResumeTemplateSelection({
  resumeId,
  userId,
  selectedTemplateId,
  templateCompleted,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    selectedTemplateId:
      typeof selectedTemplateId === 'string' && selectedTemplateId.trim()
        ? selectedTemplateId
        : null,
    completedSections: {
      ...(existing.completedSections || {}),
      template:
        typeof templateCompleted === 'boolean'
          ? templateCompleted
          : Boolean(selectedTemplateId),
      preview: false,
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}

/**
 * Renames an existing resume draft belonging to userId.
 */
export function renameResumeDraft({ resumeId, userId, title }) {
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';
  if (!trimmedTitle) {
    return { ok: false, error: 'Resume title is required.' };
  }

  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const index = readResult.records.findIndex((r) => r.id === resumeId);
  if (index === -1) return { ok: false, error: 'Resume record not found.' };
  if (readResult.records[index].userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const updated = {
    ...readResult.records[index],
    title: trimmedTitle,
    updatedAt: new Date().toISOString(),
  };
  const next = [...readResult.records];
  next[index] = updated;

  const writeResult = writeAllResumesSafe(next);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true, resume: updated };
}

/**
 * Duplicates an existing resume draft with a new unique ID while preserving
 * its selectedTemplateId and all saved resume sections.
 */
export function duplicateResumeDraft({ resumeId, userId }) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const source = readResult.records.find((r) => r.id === resumeId);
  if (!source) return { ok: false, error: 'Resume record not found.' };
  if (source.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const cloned = JSON.parse(JSON.stringify(source));
  const duplicate = {
    ...cloned,
    id: generateEntryId('res'),
    title: `${source.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
    status: 'Draft',
    selectedTemplateId: source.selectedTemplateId ?? null,
    atsScore: null,
    atsAnalysis: null,
    lastPdfGeneratedAt: null,
    lastDownloadInitiatedAt: null,
    lastExportedTemplateId: null,
    lastExportedFileName: null,
    lastExportedFileSize: null,
    lastExportedResumeFingerprint: null,
    previewVisited: false,
    completedSections: {
      ...(cloned.completedSections || {}),
      preview: false,
      atsAnalysis: false,
      pdfDownload: false,
    },
    skippedSections: {
      ...(cloned.skippedSections || {}),
      pdfDownload: false,
    },
  };

  const writeResult = writeAllResumesSafe([duplicate, ...readResult.records]);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true, resume: duplicate };
}

/**
 * Deletes a resume draft belonging to userId.
 */
export function deleteResumeDraft({ resumeId, userId }) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const existing = readResult.records.find((r) => r.id === resumeId);
  if (!existing) return { ok: false, error: 'Resume record not found.' };
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const next = readResult.records.filter((r) => r.id !== resumeId);
  const writeResult = writeAllResumesSafe(next);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true };
}


/**
 * Persists Live Preview review progress (`previewCompleted` and `previewVisited`)
 * without changing resume content, selected template, or overall Draft status.
 */
export function saveResumePreviewReview({
  resumeId,
  userId,
  previewCompleted,
  previewVisited = true,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    previewVisited: Boolean(previewVisited || existing.previewVisited),
    completedSections: {
      ...(existing.completedSections || {}),
      preview:
        typeof previewCompleted === 'boolean'
          ? previewCompleted
          : Boolean(existing.completedSections?.preview),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}


/**
 * Persists rule-based ATS analysis results and section review/skip state
 * for an existing resume belonging to userId, without modifying resume content
 * or storing unconsented raw job description text.
 */
export function saveResumeATSAnalysis({
  resumeId,
  userId,
  atsAnalysis,
  atsCompleted,
  atsSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const index = readResult.records.findIndex((record) => record.id === resumeId);
  if (index === -1) {
    return { ok: false, error: 'Resume record no longer exists.' };
  }

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const nextAnalysis =
    atsAnalysis && typeof atsAnalysis === 'object' ? atsAnalysis : existing.atsAnalysis || null;
  const nextScore =
    typeof nextAnalysis?.overallScore === 'number' ? nextAnalysis.overallScore : null;

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: 'Draft',
    atsAnalysis: nextAnalysis,
    atsScore: nextScore,
    completedSections: {
      ...(existing.completedSections || {}),
      atsAnalysis:
        typeof atsCompleted === 'boolean'
          ? atsCompleted
          : Boolean(existing.completedSections?.atsAnalysis),
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      atsAnalysis:
        typeof atsSkipped === 'boolean'
          ? atsSkipped
          : Boolean(existing.skippedSections?.atsAnalysis),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return { ok: false, error: writeResult.error };
  }

  return { ok: true, resume: updatedResume };
}


/**
 * Records actual successful PDF generation metadata on an existing resume
 * without modifying resume content, ATS analysis, or overall Draft/Completed status.
 */
export function recordResumePdfExport({ resumeId, userId, exportMeta }) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const index = readResult.records.findIndex((r) => r.id === resumeId);
  if (index === -1) return { ok: false, error: 'Resume record no longer exists.' };

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    lastPdfGeneratedAt: exportMeta?.generatedAt || now,
    lastDownloadInitiatedAt: exportMeta?.downloadInitiatedAt || now,
    lastExportedTemplateId: exportMeta?.templateId || existing.selectedTemplateId || null,
    lastExportedFileName: exportMeta?.fileName || null,
    lastExportedFileSize:
      typeof exportMeta?.fileSizeBytes === 'number'
        ? exportMeta.fileSizeBytes
        : null,
    lastExportedResumeFingerprint: exportMeta?.resumeFingerprint || null,
    skippedSections: {
      ...(existing.skippedSections || {}),
      pdfDownload: false,
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true, resume: updatedResume };
}

/**
 * Saves explicit PDF Download completion or skip state without clearing resume data.
 */
export function saveResumePdfSectionState({
  resumeId,
  userId,
  pdfCompleted,
  pdfSkipped,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const index = readResult.records.findIndex((r) => r.id === resumeId);
  if (index === -1) return { ok: false, error: 'Resume record no longer exists.' };

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    completedSections: {
      ...(existing.completedSections || {}),
      pdfDownload:
        typeof pdfCompleted === 'boolean'
          ? pdfCompleted
          : Boolean(existing.completedSections?.pdfDownload),
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      pdfDownload:
        typeof pdfSkipped === 'boolean'
          ? pdfSkipped
          : Boolean(existing.skippedSections?.pdfDownload),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true, resume: updatedResume };
}

/**
 * Explicitly marks a validated resume as Completed or Draft upon user confirmation.
 */
export function markResumeCompletedStatus({ resumeId, userId, completed = true }) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const index = readResult.records.findIndex((r) => r.id === resumeId);
  if (index === -1) return { ok: false, error: 'Resume record no longer exists.' };

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const now = new Date().toISOString();
  const updatedResume = {
    ...existing,
    updatedAt: now,
    status: completed ? 'Completed' : 'Draft',
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) return { ok: false, error: writeResult.error };
  return { ok: true, resume: updatedResume };
}

/**
 * Persists validated resume typography, layout, spacing, divider, bullet, and photo
 * customization for an existing resume belonging to `userId` without modifying content
 * or `selectedTemplateId`.
 */
export function saveResumeCustomization({
  resumeId,
  userId,
  customization,
  themeCompleted,
  themeSkipped,
  touchUpdatedAt = true,
}) {
  const readResult = readAllResumesSafe();
  if (!readResult.ok) return { ok: false, error: readResult.error };

  const index = readResult.records.findIndex((r) => r.id === resumeId);
  if (index === -1) return { ok: false, error: 'Resume record no longer exists.' };

  const existing = readResult.records[index];
  if (existing.userId !== userId) {
    return { ok: false, error: 'Unauthorized demo access for this resume.' };
  }

  const normalizedResult = validateAndNormalizeCustomization(customization);
  const now = new Date().toISOString();

  const updatedResume = {
    ...existing,
    updatedAt: touchUpdatedAt ? now : existing.updatedAt,
    customization: normalizedResult.customization,
    completedSections: {
      ...(existing.completedSections || {}),
      theme:
        typeof themeCompleted === 'boolean'
          ? themeCompleted
          : Boolean(existing.completedSections?.theme),
    },
    skippedSections: {
      ...(existing.skippedSections || {}),
      theme:
        typeof themeSkipped === 'boolean'
          ? themeSkipped
          : Boolean(existing.skippedSections?.theme),
    },
  };

  const nextRecords = [...readResult.records];
  nextRecords[index] = updatedResume;

  const writeResult = writeAllResumesSafe(nextRecords);
  if (!writeResult.ok) {
    return {
      ok: false,
      error: writeResult.error,
      quotaExceeded: Boolean(writeResult.quotaExceeded),
    };
  }

  return {
    ok: true,
    resume: updatedResume,
    warnings: normalizedResult.warnings,
  };
}

/**
 * Reads independent website UI preferences scoped per demo user.
 * Strictly isolated from resume document styling, exported PDFs, and ATS scoring.
 */
export function getWebsitePreferences(userId) {
  if (!userId) return { ok: true, preferences: { ...DEFAULT_WEBSITE_PREFERENCES } };
  try {
    const raw = localStorage.getItem(WEBSITE_PREFS_STORAGE_KEY);
    if (!raw) return { ok: true, preferences: { ...DEFAULT_WEBSITE_PREFERENCES } };
    const map = JSON.parse(raw);
    if (!map || typeof map !== 'object') {
      return { ok: true, preferences: { ...DEFAULT_WEBSITE_PREFERENCES } };
    }
    return {
      ok: true,
      preferences: validateWebsitePreferences(map[userId]),
    };
  } catch {
    return {
      ok: false,
      preferences: { ...DEFAULT_WEBSITE_PREFERENCES },
      error: 'Unable to read website appearance preferences from Local Storage.',
    };
  }
}

/**
 * Persists independent website UI preferences scoped per demo user.
 */
export function saveWebsitePreferences(userId, preferences) {
  if (!userId) {
    return { ok: false, error: 'Active demo user is required to save preferences.' };
  }
  const normalized = validateWebsitePreferences(preferences);
  try {
    let existingMap = {};
    const raw = localStorage.getItem(WEBSITE_PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        existingMap = parsed;
      }
    }
    const nextMap = {
      ...existingMap,
      [userId]: normalized,
    };
    localStorage.setItem(WEBSITE_PREFS_STORAGE_KEY, JSON.stringify(nextMap));
    return { ok: true, preferences: normalized };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' || err?.name === 'NS_ERROR_DOM_QUOTA_REACHED';
    return {
      ok: false,
      quotaExceeded: isQuota,
      error: isQuota
        ? 'Local Storage space limit exceeded while saving website preferences.'
        : 'Unable to save website appearance preferences to Local Storage.',
    };
  }
}
