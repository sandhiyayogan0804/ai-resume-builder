import {
  KEYWORD_ALIASES,
  buildKeywordDictionaryList,
} from '../data/keywordDictionary.js';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Boundary-safe technical term matcher.
 * Preserves special symbols in C++, C#, .NET, React.js, Node.js and prevents false
 * substring matches such as "Java" inside "JavaScript", "C" inside "C++" or "CSS",
 * or "SQL" inside unrelated longer words.
 */
export function containsKeywordTerm(text, candidate) {
  const clean = typeof candidate === 'string' ? candidate.trim() : '';
  if (!clean || typeof text !== 'string' || !text) return false;

  const escaped = escapeRegExp(clean);
  // Disallow alphanumeric or +/# before/after so "C" never matches "C++" or "C#",
  // and prevent "." directly preceding unless term itself begins with "." (e.g. ".NET")
  const leftBoundary = clean.startsWith('.')
    ? '(?<![A-Za-z0-9])'
    : '(?<![A-Za-z0-9.#+])';
  const rightBoundary = '(?![A-Za-z0-9+#])';

  const regex = new RegExp(`${leftBoundary}${escaped}${rightBoundary}`, 'i');
  return regex.test(text);
}

function getSearchVariantsForCanonical(term) {
  const key = term.trim();
  const explicit = KEYWORD_ALIASES[key] || [];
  const all = new Set([key, ...explicit]);
  return Array.from(all);
}

/**
 * Collects plain-text content strictly from visible, non-skipped resume sections
 * and tracks explicit user skill names for keyword matching.
 */
export function extractVisibleResumeCorpus(resume) {
  const chunks = [];
  const visibleSkillLowerSet = new Set();

  const introType = resume?.selectedIntroductionType || 'Professional Summary';
  if (introType === 'Professional Summary' && resume?.professionalSummary?.trim()) {
    chunks.push(resume.professionalSummary.trim());
  } else if (introType === 'Career Objective' && resume?.careerObjective?.trim()) {
    chunks.push(resume.careerObjective.trim());
  }

  if (resume?.personalInformation?.professionalTitle?.trim()) {
    chunks.push(resume.personalInformation.professionalTitle.trim());
  }

  if (!resume?.skippedSections?.skills && resume?.skills) {
    ['technicalSkills', 'softSkills', 'toolsAndTechnologies'].forEach((cat) => {
      const list = Array.isArray(resume.skills[cat]) ? resume.skills[cat] : [];
      list.forEach((item) => {
        if (item?.name?.trim()) {
          const nm = item.name.trim();
          chunks.push(nm);
          visibleSkillLowerSet.add(nm.toLowerCase());
        }
      });
    });
    if (Array.isArray(resume.skills.languages)) {
      resume.skills.languages.forEach((lang) => {
        if (lang?.name?.trim()) chunks.push(lang.name.trim());
      });
    }
  }

  if (!resume?.skippedSections?.workExperience && Array.isArray(resume?.workExperience)) {
    resume.workExperience.forEach((exp) => {
      if (!exp) return;
      [exp.jobTitle, exp.companyName, exp.department, exp.technologies].forEach((v) => {
        if (v?.trim()) chunks.push(v.trim());
      });
      (exp.responsibilities || []).forEach((r) => {
        if (r?.trim()) chunks.push(r.trim());
      });
      (exp.achievements || []).forEach((a) => {
        if (a?.trim()) chunks.push(a.trim());
      });
    });
  }

  if (!resume?.skippedSections?.projects && Array.isArray(resume?.projects)) {
    resume.projects.forEach((prj) => {
      if (!prj) return;
      [prj.title, prj.projectType, prj.customProjectType, prj.role, prj.description].forEach(
        (v) => {
          if (v?.trim()) chunks.push(v.trim());
        }
      );
      (prj.technologies || []).forEach((t) => {
        if (t?.trim()) chunks.push(t.trim());
      });
      (prj.keyFeatures || []).forEach((f) => {
        if (f?.trim()) chunks.push(f.trim());
      });
      (prj.contributions || []).forEach((c) => {
        if (c?.trim()) chunks.push(c.trim());
      });
      (prj.achievements || []).forEach((a) => {
        if (a?.trim()) chunks.push(a.trim());
      });
    });
  }

  if (!resume?.skippedSections?.education && Array.isArray(resume?.education)) {
    resume.education.forEach((edu) => {
      if (!edu) return;
      [
        edu.qualification,
        edu.customQualification,
        edu.fieldOfStudy,
        edu.institutionName,
        edu.achievements,
      ].forEach((v) => {
        if (v?.trim()) chunks.push(v.trim());
      });
    });
  }

  if (!resume?.skippedSections?.certifications && Array.isArray(resume?.certifications)) {
    resume.certifications.forEach((cert) => {
      if (!cert) return;
      [cert.name, cert.issuingOrganization, cert.description].forEach((v) => {
        if (v?.trim()) chunks.push(v.trim());
      });
    });
  }

  return {
    corpusText: chunks.join('\n'),
    visibleSkillLowerSet,
  };
}

/**
 * Compares recognized unique job description keywords against ALL visible,
 * non-skipped resume sections (Module 12).
 */
export function matchJobDescriptionToVisibleResume({ jobDescription, resume }) {
  const plainText = typeof jobDescription === 'string' ? jobDescription.trim() : '';
  if (!plainText) {
    return {
      hasJobDescription: false,
      recognizedKeywords: [],
      matchedKeywords: [],
      missingKeywords: [],
      matchPercentage: null,
    };
  }

  const dictionary = buildKeywordDictionaryList(resume?.skills);
  const { corpusText, visibleSkillLowerSet } = extractVisibleResumeCorpus(resume);

  const recognizedKeywords = [];
  const matchedKeywords = [];
  const missingKeywords = [];
  const seenCanonical = new Set();

  for (const term of dictionary) {
    const canonKey = term.toLowerCase();
    if (seenCanonical.has(canonKey)) continue;

    const variants = getSearchVariantsForCanonical(term);
    const appearsInJD = variants.some((v) => containsKeywordTerm(plainText, v));
    if (!appearsInJD) continue;

    seenCanonical.add(canonKey);
    recognizedKeywords.push(term);

    const matchedInResume = variants.some(
      (v) =>
        visibleSkillLowerSet.has(v.toLowerCase()) ||
        containsKeywordTerm(corpusText, v)
    );

    if (matchedInResume) {
      matchedKeywords.push(term);
    } else {
      missingKeywords.push(term);
    }
  }

  const totalRecognized = recognizedKeywords.length;
  const matchPercentage =
    totalRecognized > 0
      ? (matchedKeywords.length / totalRecognized) * 100
      : null;

  return {
    hasJobDescription: true,
    recognizedKeywords,
    matchedKeywords,
    missingKeywords,
    matchPercentage,
  };
}

/**
 * Backward-compatible Module 9 helper comparing pasted plain-text JD against user skills.
 */
export function compareJobDescriptionKeywords({ jobDescription, resumeSkills }) {
  const res = matchJobDescriptionToVisibleResume({
    jobDescription,
    resume: {
      skills: resumeSkills,
      selectedIntroductionType: 'None',
      skippedSections: {
        education: true,
        workExperience: true,
        projects: true,
        certifications: true,
      },
    },
  });
  return {
    recognizedKeywords: res.recognizedKeywords,
    matchedKeywords: res.matchedKeywords,
    missingKeywords: res.missingKeywords,
  };
}
