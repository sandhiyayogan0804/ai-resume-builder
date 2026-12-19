import {
  ATS_SCORING_VERSION,
  ATS_BULLET_MAX_WORDS,
  ATS_CATEGORY_CONFIG,
  getScoreReadinessBand,
} from '../data/atsScoringRules.js';
import {
  validatePersonalInformation,
  validateEducationEntry,
  validateWorkExperienceEntry,
  validateProjectEntry,
  validateCertificationEntry,
} from './validation.js';
import { analyzeTextGrammarAndFormatting } from './textImprovement.js';
import { matchJobDescriptionToVisibleResume } from './keywordMatching.js';
import { computeFullAnalysisFingerprint } from './resumeFingerprint.js';

function roundPoints(val) {
  return Math.round(val * 100) / 100;
}

function countWords(text) {
  if (typeof text !== 'string') return 0;
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function getVisibleSkillStats(resume) {
  if (resume?.skippedSections?.skills) {
    return {
      isSkipped: true,
      totalCount: 0,
      duplicateNames: [],
      validNames: [],
    };
  }

  const skills = resume?.skills || {};
  const seen = new Set();
  const duplicateNames = [];
  const validNames = [];

  ['technicalSkills', 'softSkills', 'toolsAndTechnologies'].forEach((cat) => {
    const list = Array.isArray(skills[cat]) ? skills[cat] : [];
    list.forEach((item) => {
      const name = typeof item?.name === 'string' ? item.name.trim() : '';
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) {
        if (!duplicateNames.includes(name)) duplicateNames.push(name);
      } else {
        seen.add(key);
        validNames.push(name);
      }
    });
  });

  return {
    isSkipped: false,
    totalCount: validNames.length + duplicateNames.length,
    duplicateNames,
    validNames,
  };
}

/**
 * Deterministic frontend ATS readiness scoring engine.
 * Zero Math.random(), zero artificial delays, zero fabricated points.
 */
export function evaluateResumeATS({
  resume,
  templateMeta,
  targetJobRole = '',
  jobDescription = '',
  bulletMaxWords = ATS_BULLET_MAX_WORDS,
}) {
  const safeResume = resume || {};
  const pi = safeResume.personalInformation || {};
  const skipped = safeResume.skippedSections || {};

  const fp = computeFullAnalysisFingerprint({
    resume: safeResume,
    selectedTemplateId: templateMeta?.id || safeResume.selectedTemplateId,
    jobDescription,
    targetJobRole,
  });

  // Check if resume has any meaningful visible content
  const introType =
    safeResume.selectedIntroductionType || 'Professional Summary';
  const activeIntroText =
    introType === 'Career Objective'
      ? (safeResume.careerObjective || '').trim()
      : introType === 'Professional Summary'
        ? (safeResume.professionalSummary || '').trim()
        : '';

  const eduList = !skipped.education && Array.isArray(safeResume.education)
    ? safeResume.education
    : [];
  const expList = !skipped.workExperience && Array.isArray(safeResume.workExperience)
    ? safeResume.workExperience
    : [];
  const prjList = !skipped.projects && Array.isArray(safeResume.projects)
    ? safeResume.projects
    : [];
  const certList = !skipped.certifications && Array.isArray(safeResume.certifications)
    ? safeResume.certifications
    : [];
  const skillStats = getVisibleSkillStats(safeResume);

  const hasAnyPersonalInput = Boolean(
    pi.fullName?.trim() ||
      pi.email?.trim() ||
      pi.phone?.trim() ||
      pi.professionalTitle?.trim()
  );
  const hasAnySectionEntries =
    Boolean(activeIntroText) ||
    eduList.length > 0 ||
    expList.length > 0 ||
    prjList.length > 0 ||
    certList.length > 0 ||
    skillStats.totalCount > 0;

  if (!hasAnyPersonalInput && !hasAnySectionEntries) {
    return {
      analysisStatus: 'insufficient_information',
      overallScore: null,
      readinessBand: null,
      analysisMode: 'Insufficient Information',
      earnedPoints: 0,
      applicableMaximumPoints: 0,
      categoryScores: [],
      passedChecks: [],
      failedChecks: [],
      nonApplicableChecks: [],
      matchedKeywords: [],
      missingKeywords: [],
      recognizedKeywords: [],
      keywordMatchPercentage: null,
      recommendations: [
        {
          id: 'rec-empty-resume',
          priority: 'High Priority',
          title: 'Add Personal Information and Resume Content',
          sectionId: 'personal',
          sectionLabel: 'Personal Information',
          explanation:
            'No visible resume content was found to evaluate.',
          suggestedAction:
            'Enter your name, email, phone number, and at least one resume section before running ATS analysis.',
          recoverablePoints: null,
          suggestionTriggerSection: null,
        },
      ],
      analyzedAt: new Date().toISOString(),
      scoringVersion: ATS_SCORING_VERSION,
      resumeFingerprint: fp.resumeFingerprint,
      jobDescriptionHash: fp.jobDescriptionHash,
      fullFingerprint: fp.fullFingerprint,
      targetJobRole: (targetJobRole || '').trim(),
      hasJobDescription: Boolean(jobDescription?.trim()),
    };
  }

  const passedChecks = [];
  const failedChecks = [];
  const nonApplicableChecks = [];
  const recommendations = [];

  // ------------------------------------------------------------
  // 1. Personal Information (15 pts max)
  // ------------------------------------------------------------
  const piVal = validatePersonalInformation(pi);
  const nameValid = !piVal.errors.fullName && Boolean(pi.fullName?.trim());
  const emailValid = !piVal.errors.email && Boolean(pi.email?.trim());
  const phoneValid = !piVal.errors.phone && Boolean(pi.phone?.trim());

  let piEarned = 0;
  const piPassed = [];
  const piFailed = [];

  if (nameValid) {
    piEarned += 5;
    piPassed.push('Full Name is present and valid (5 / 5 pts).');
    passedChecks.push({
      category: 'Personal Information',
      text: 'Required Full Name is complete.',
    });
  } else {
    piFailed.push('Full Name is missing or empty (0 / 5 pts).');
    failedChecks.push({
      category: 'Personal Information',
      text: 'Full Name is missing.',
    });
    recommendations.push({
      id: 'rec-pi-name',
      priority: 'High Priority',
      title: 'Enter Your Full Name',
      sectionId: 'personal',
      sectionLabel: 'Personal Information',
      explanation: piVal.errors.fullName || 'Full Name is a required header detail.',
      suggestedAction: 'Add your full name in the Personal Information section.',
      recoverablePoints: 5,
      suggestionTriggerSection: null,
    });
  }

  if (emailValid) {
    piEarned += 5;
    piPassed.push('Email address format is valid (5 / 5 pts).');
    passedChecks.push({
      category: 'Personal Information',
      text: 'Valid Email Address is included.',
    });
  } else {
    piFailed.push('Email address is missing or invalid (0 / 5 pts).');
    failedChecks.push({
      category: 'Personal Information',
      text: 'Valid Email Address is missing.',
    });
    recommendations.push({
      id: 'rec-pi-email',
      priority: 'High Priority',
      title: 'Enter a Valid Email Address',
      sectionId: 'personal',
      sectionLabel: 'Personal Information',
      explanation: piVal.errors.email || 'A valid email address is required for employer contact.',
      suggestedAction: 'Enter or fix your email address in Personal Information.',
      recoverablePoints: 5,
      suggestionTriggerSection: null,
    });
  }

  if (phoneValid) {
    piEarned += 5;
    piPassed.push('Phone number format is valid (5 / 5 pts).');
    passedChecks.push({
      category: 'Personal Information',
      text: 'Valid Phone Number is included.',
    });
  } else {
    piFailed.push('Phone number is missing or invalid (0 / 5 pts).');
    failedChecks.push({
      category: 'Personal Information',
      text: 'Valid Phone Number is missing.',
    });
    recommendations.push({
      id: 'rec-pi-phone',
      priority: 'High Priority',
      title: 'Enter a Valid Phone Number',
      sectionId: 'personal',
      sectionLabel: 'Personal Information',
      explanation: piVal.errors.phone || 'A valid phone number helps recruiters reach you directly.',
      suggestedAction: 'Add or verify your phone number in Personal Information.',
      recoverablePoints: 5,
      suggestionTriggerSection: null,
    });
  }

  const piCategory = {
    key: 'personalInformation',
    label: 'Personal Information',
    status: 'Applicable',
    earnedPoints: piEarned,
    applicableMaxPoints: 15,
    maxPoints: 15,
    percentage: Math.round((piEarned / 15) * 100),
    passedChecks: piPassed,
    failedChecks: piFailed,
    nonApplicableChecks: [],
    calculationSummary: `${piEarned} / 15 points (5 pts each for valid Full Name, Email, and Phone; optional URLs/photo are not penalized).`,
  };

  // ------------------------------------------------------------
  // 2. Resume Section Completeness (20 pts max, proportional)
  // ------------------------------------------------------------
  const secParts = [];
  const secPassed = [];
  const secFailed = [];
  const secNA = [];

  if (introType === 'None') {
    secNA.push('Introduction section explicitly set to None (excluded from penalty).');
    nonApplicableChecks.push({
      category: 'Resume Section Completeness',
      text: 'Introduction section skipped (None).',
    });
  } else if (activeIntroText.length > 0) {
    secParts.push({
      id: 'summary',
      label: introType,
      ratio: 1,
      detail: `${introType} is filled and visible.`,
    });
  } else {
    secNA.push(`${introType} has not been entered yet (optional review reminder).`);
    nonApplicableChecks.push({
      category: 'Resume Section Completeness',
      text: `${introType} has not been filled or skipped yet.`,
    });
  }

  const listEvaluators = [
    {
      key: 'education',
      sectionId: 'education',
      label: 'Education',
      isSkipped: Boolean(skipped.education),
      entries: eduList,
      validator: (e) => validateEducationEntry(e).isValid,
      recTitle: 'Complete Incomplete Education Entry',
      recAction: 'Fill missing institution, qualification, or date fields in Education.',
    },
    {
      key: 'workExperience',
      sectionId: 'experience',
      label: 'Work Experience',
      isSkipped: Boolean(skipped.workExperience),
      entries: expList,
      validator: (e) => validateWorkExperienceEntry(e).isValid,
      recTitle: 'Complete Incomplete Work Experience Entry',
      recAction: 'Fill missing company, job title, or employment dates in Work Experience.',
    },
    {
      key: 'projects',
      sectionId: 'projects',
      label: 'Projects',
      isSkipped: Boolean(skipped.projects),
      entries: prjList,
      validator: (e) => validateProjectEntry(e).isValid,
      recTitle: 'Complete Incomplete Project Entry',
      recAction: 'Add a required Project Title or fix invalid URLs/dates in Projects.',
    },
    {
      key: 'certifications',
      sectionId: 'certifications',
      label: 'Certifications',
      isSkipped: Boolean(skipped.certifications),
      entries: certList,
      validator: (e) => validateCertificationEntry(e).isValid,
      recTitle: 'Complete Incomplete Certification Entry',
      recAction: 'Enter certification name, issuing organization, or valid dates/URLs.',
    },
  ];

  listEvaluators.forEach((sec) => {
    if (sec.isSkipped) {
      secNA.push(`${sec.label} is intentionally skipped (not penalized).`);
      nonApplicableChecks.push({
        category: 'Resume Section Completeness',
        text: `${sec.label} intentionally skipped.`,
      });
      return;
    }

    if (sec.entries.length === 0) {
      secNA.push(`${sec.label} has no entries yet (review reminder; not penalized).`);
      nonApplicableChecks.push({
        category: 'Resume Section Completeness',
        text: `${sec.label} not yet reviewed or added.`,
      });
      return;
    }

    const validCount = sec.entries.filter((e) => sec.validator(e)).length;
    const ratio = validCount / sec.entries.length;
    secParts.push({
      id: sec.sectionId,
      label: sec.label,
      ratio,
      detail: `${sec.label}: ${validCount} of ${sec.entries.length} entries pass validation.`,
      recTitle: sec.recTitle,
      recAction: sec.recAction,
    });
  });

  let compCategory;
  if (secParts.length === 0) {
    compCategory = {
      key: 'sectionCompleteness',
      label: 'Resume Section Completeness',
      status: 'Not Applicable',
      earnedPoints: 0,
      applicableMaxPoints: 0,
      maxPoints: 20,
      percentage: null,
      passedChecks: [],
      failedChecks: [],
      nonApplicableChecks: secNA,
      calculationSummary:
        'Not Applicable: no optional resume content sections have been entered yet (skipped sections are not penalized).',
    };
    recommendations.push({
      id: 'rec-comp-start',
      priority: 'Medium Priority',
      title: 'Add Supporting Resume Sections',
      sectionId: 'education',
      sectionLabel: 'Education',
      explanation:
        'No summary, education, work experience, project, or certification entries are currently present.',
      suggestedAction:
        'Add your genuine qualifications or experience to build out your resume.',
      recoverablePoints: null,
      suggestionTriggerSection: null,
    });
  } else {
    const sharePerPart = 20 / secParts.length;
    let compEarnedRaw = 0;

    secParts.forEach((p) => {
      const partEarned = sharePerPart * p.ratio;
      compEarnedRaw += partEarned;
      if (p.ratio >= 1) {
        secPassed.push(`${p.detail} (${roundPoints(partEarned)} / ${roundPoints(sharePerPart)} pts)`);
        passedChecks.push({
          category: 'Resume Section Completeness',
          text: p.detail,
        });
      } else {
        const lost = roundPoints(sharePerPart - partEarned);
        secFailed.push(`${p.detail} (${roundPoints(partEarned)} / ${roundPoints(sharePerPart)} pts)`);
        failedChecks.push({
          category: 'Resume Section Completeness',
          text: p.detail,
        });
        if (p.recTitle) {
          recommendations.push({
            id: `rec-comp-${p.id}`,
            priority: 'High Priority',
            title: p.recTitle,
            sectionId: p.id,
            sectionLabel: p.label,
            explanation: p.detail,
            suggestedAction: p.recAction,
            recoverablePoints: lost,
            suggestionTriggerSection: null,
          });
        }
      }
    });

    const compEarned = roundPoints(compEarnedRaw);
    compCategory = {
      key: 'sectionCompleteness',
      label: 'Resume Section Completeness',
      status: 'Applicable',
      earnedPoints: compEarned,
      applicableMaxPoints: 20,
      maxPoints: 20,
      percentage: Math.round((compEarned / 20) * 100),
      passedChecks: secPassed,
      failedChecks: secFailed,
      nonApplicableChecks: secNA,
      calculationSummary: `20 points divided proportionally across ${secParts.length} active section(s) (${roundPoints(sharePerPart)} pts each).`,
    };
  }

  // ------------------------------------------------------------
  // 3. Skills and Qualifications (15 pts max)
  // ------------------------------------------------------------
  let sqEarned = 0;
  let sqApplicableMax = 0;
  const sqPassed = [];
  const sqFailed = [];
  const sqNA = [];

  if (skillStats.isSkipped) {
    sqNA.push('Skills section explicitly skipped (skill checks marked Not Applicable).');
    nonApplicableChecks.push({
      category: 'Skills and Qualifications',
      text: 'Skill-specific checks marked Not Applicable (Skills skipped).',
    });
  } else {
    sqApplicableMax += 10;
    if (skillStats.validNames.length >= 1) {
      sqEarned += 5;
      sqPassed.push(`At least one valid visible skill found (${skillStats.validNames.length} unique).`);
      passedChecks.push({
        category: 'Skills and Qualifications',
        text: 'Visible skills are listed in the Skills section.',
      });
    } else {
      sqFailed.push('No valid visible skills listed yet (0 / 5 pts).');
      failedChecks.push({
        category: 'Skills and Qualifications',
        text: 'No valid visible skills entered.',
      });
      recommendations.push({
        id: 'rec-skills-empty',
        priority: 'Medium Priority',
        title: 'Add Relevant Skills You Possess',
        sectionId: 'skills',
        sectionLabel: 'Skills',
        explanation: 'At least one visible skill helps highlight your capabilities.',
        suggestedAction: 'Add your genuine technical, soft, or tool skills in the Skills section.',
        recoverablePoints: 10,
        suggestionTriggerSection: null,
      });
    }

    if (skillStats.validNames.length === 0) {
      sqFailed.push('Duplicate-free skill check requires at least one entered skill (0 / 5 pts).');
      failedChecks.push({
        category: 'Skills and Qualifications',
        text: 'Skills list is empty.',
      });
    } else if (skillStats.duplicateNames.length === 0) {
      sqEarned += 5;
      sqPassed.push('No duplicate skill entries detected across skill categories (5 / 5 pts).');
      passedChecks.push({
        category: 'Skills and Qualifications',
        text: 'No duplicate skills detected.',
      });
    } else {
      sqFailed.push(
        `Duplicate skill entries found: ${skillStats.duplicateNames.join(', ')} (0 / 5 pts).`
      );
      failedChecks.push({
        category: 'Skills and Qualifications',
        text: `Duplicate skills detected (${skillStats.duplicateNames.join(', ')}).`,
      });
      recommendations.push({
        id: 'rec-skills-dups',
        priority: 'Medium Priority',
        title: 'Remove Duplicate Skill Entries',
        sectionId: 'skills',
        sectionLabel: 'Skills',
        explanation: `Duplicate entries (${skillStats.duplicateNames.join(', ')}) appear across categories.`,
        suggestedAction: 'Keep each skill once in its primary category.',
        recoverablePoints: 5,
        suggestionTriggerSection: null,
      });
    }
  }

  const allQualSectionsSkipped =
    Boolean(skipped.education) &&
    Boolean(skipped.workExperience) &&
    Boolean(skipped.projects) &&
    Boolean(skipped.certifications);

  if (allQualSectionsSkipped) {
    sqNA.push('All qualification sections are skipped (supporting qualification check Not Applicable).');
    nonApplicableChecks.push({
      category: 'Skills and Qualifications',
      text: 'All supporting qualification sections were explicitly skipped.',
    });
  } else {
    sqApplicableMax += 5;
    const validSupportingCount =
      eduList.filter((e) => validateEducationEntry(e).isValid).length +
      expList.filter((e) => validateWorkExperienceEntry(e).isValid).length +
      prjList.filter((e) => validateProjectEntry(e).isValid).length +
      certList.filter((e) => validateCertificationEntry(e).isValid).length;

    if (validSupportingCount >= 1) {
      sqEarned += 5;
      sqPassed.push(`Valid supporting qualification records present (${validSupportingCount} valid entries).`);
      passedChecks.push({
        category: 'Skills and Qualifications',
        text: 'At least one supporting Education, Experience, Project, or Certification entry is valid.',
      });
    } else {
      sqFailed.push('No complete Education, Experience, Project, or Certification entry yet (0 / 5 pts).');
      failedChecks.push({
        category: 'Skills and Qualifications',
        text: 'No valid supporting qualification entry found.',
      });
      recommendations.push({
        id: 'rec-sq-qual',
        priority: 'High Priority',
        title: 'Complete a Supporting Qualification Entry',
        sectionId: 'education',
        sectionLabel: 'Education',
        explanation: 'At least one valid education, experience, project, or certification entry supports your skills.',
        suggestedAction: 'Complete an Education, Work Experience, Project, or Certification entry.',
        recoverablePoints: 5,
        suggestionTriggerSection: null,
      });
    }
  }

  const sqCategory = {
    key: 'skillsQualifications',
    label: 'Skills and Qualifications',
    status: sqApplicableMax > 0 ? 'Applicable' : 'Not Applicable',
    earnedPoints: roundPoints(sqEarned),
    applicableMaxPoints: sqApplicableMax,
    maxPoints: 15,
    percentage:
      sqApplicableMax > 0
        ? Math.round((sqEarned / sqApplicableMax) * 100)
        : null,
    passedChecks: sqPassed,
    failedChecks: sqFailed,
    nonApplicableChecks: sqNA,
    calculationSummary:
      sqApplicableMax > 0
        ? `${roundPoints(sqEarned)} / ${sqApplicableMax} applicable points (5 pts visible skills, 5 pts non-duplicate skills, 5 pts valid supporting qualification).`
        : 'Not Applicable: Skills and supporting qualification sections are skipped.',
  };

  // ------------------------------------------------------------
  // 4. Content Quality (15 pts max — proportional checks)
  // ------------------------------------------------------------
  const textItems = [];
  const bulletItems = [];
  const descriptionItems = [];

  if (activeIntroText) {
    textItems.push({ text: activeIntroText, isBullet: false, source: introType, sectionId: 'aiSuggestions' });
    descriptionItems.push({ text: activeIntroText, sectionId: 'aiSuggestions', label: introType });
  }

  expList.forEach((exp) => {
    const resps = Array.isArray(exp.responsibilities) ? exp.responsibilities : [];
    const achs = Array.isArray(exp.achievements) ? exp.achievements : [];
    [...resps, ...achs].forEach((b) => {
      if (typeof b === 'string') {
        textItems.push({ text: b, isBullet: true, source: 'Work Experience', sectionId: 'experience' });
        bulletItems.push({ text: b, source: 'Work Experience', sectionId: 'experience' });
      }
    });
  });

  prjList.forEach((prj) => {
    if (typeof prj.description === 'string' && prj.description.trim()) {
      textItems.push({ text: prj.description, isBullet: false, source: 'Projects', sectionId: 'projects' });
      descriptionItems.push({ text: prj.description, sectionId: 'projects', label: 'Project Description' });
    }
    const prjBullets = [
      ...(prj.keyFeatures || []),
      ...(prj.contributions || []),
      ...(prj.achievements || []),
    ];
    prjBullets.forEach((b) => {
      if (typeof b === 'string') {
        textItems.push({ text: b, isBullet: true, source: 'Projects', sectionId: 'projects' });
        bulletItems.push({ text: b, source: 'Projects', sectionId: 'projects' });
      }
    });
  });

  eduList.forEach((edu) => {
    if (typeof edu.achievements === 'string' && edu.achievements.trim()) {
      textItems.push({ text: edu.achievements, isBullet: false, source: 'Education', sectionId: 'education' });
      descriptionItems.push({ text: edu.achievements, sectionId: 'education', label: 'Academic Achievements' });
    }
  });

  certList.forEach((cert) => {
    if (typeof cert.description === 'string' && cert.description.trim()) {
      textItems.push({ text: cert.description, isBullet: false, source: 'Certifications', sectionId: 'certifications' });
      descriptionItems.push({ text: cert.description, sectionId: 'certifications', label: 'Certification Description' });
    }
  });

  let cqEarned = 0;
  let cqApplicableMax = 0;
  const cqPassed = [];
  const cqFailed = [];
  const cqNA = [];

  // Check 4A: Text cleanliness & whitespace consistency (5 pts)
  const nonEmptyTextItems = textItems.filter((item) => item.text.trim().length > 0);
  const emptyBulletsCount = bulletItems.filter((b) => b.text.trim().length === 0).length;

  if (nonEmptyTextItems.length === 0 && emptyBulletsCount === 0) {
    cqNA.push('Text cleanliness check Not Applicable (no descriptive text or bullets entered).');
    nonApplicableChecks.push({
      category: 'Content Quality',
      text: 'Text cleanliness check Not Applicable (no text content entered).',
    });
  } else {
    cqApplicableMax += 5;
    let cleanPassCount = 0;
    const totalCleanChecks = nonEmptyTextItems.length + emptyBulletsCount;

    nonEmptyTextItems.forEach((item) => {
      const analysis = analyzeTextGrammarAndFormatting(item.text, {
        isBullet: item.isBullet,
      });
      if (analysis.issues.length === 0) {
        cleanPassCount += 1;
      }
    });

    const cleanRatio = totalCleanChecks > 0 ? cleanPassCount / totalCleanChecks : 0;
    const cleanPts = roundPoints(cleanRatio * 5);
    cqEarned += cleanPts;

    if (cleanRatio >= 1) {
      cqPassed.push('All descriptive text and bullets pass spacing, punctuation, and casing checks (5 / 5 pts).');
      passedChecks.push({
        category: 'Content Quality',
        text: 'Text whitespace and formatting checks passed.',
      });
    } else {
      const lost = roundPoints(5 - cleanPts);
      const firstDirty =
        nonEmptyTextItems.find(
          (item) =>
            analyzeTextGrammarAndFormatting(item.text, { isBullet: item.isBullet })
              .issues.length > 0
        ) || nonEmptyTextItems[0];
      cqFailed.push(
        `${cleanPassCount} of ${totalCleanChecks} text items passed cleanliness/whitespace checks (${cleanPts} / 5 pts).`
      );
      failedChecks.push({
        category: 'Content Quality',
        text: 'Minor spacing, repeated words/punctuation, or empty bullet issues found.',
      });
      recommendations.push({
        id: 'rec-cq-clean',
        priority: 'Low Priority',
        title: 'Clean Extra Spaces, Punctuation, or Empty Bullets',
        sectionId: firstDirty?.sectionId || 'aiSuggestions',
        sectionLabel: firstDirty?.source || 'AI Suggestions',
        explanation:
          'Detected extra whitespace, manual bullet prefixes, repeated punctuation, duplicate consecutive words, or blank bullets.',
        suggestedAction:
          'Review formatting in AI Suggestions (Grammar & Formatting category) or tidy the affected entries.',
        recoverablePoints: lost,
        suggestionTriggerSection: 'aiSuggestions',
      });
    }
  }

  // Check 4B: Readability & bullet-point length guidelines (5 pts)
  const readableTargets = [
    ...bulletItems.filter((b) => b.text.trim().length > 0).map((b) => ({
      ...b,
      isBullet: true,
    })),
    ...descriptionItems.map((d) => ({
      text: d.text,
      source: d.label,
      sectionId: d.sectionId,
      isBullet: false,
    })),
  ];

  if (readableTargets.length === 0) {
    cqNA.push('Readability length check Not Applicable (no descriptions or bullets entered).');
    nonApplicableChecks.push({
      category: 'Content Quality',
      text: 'Description readability check Not Applicable.',
    });
  } else {
    cqApplicableMax += 5;
    const passReadability = readableTargets.filter((t) => {
      const words = countWords(t.text);
      if (t.isBullet) {
        return words >= 2 && words <= bulletMaxWords;
      }
      return words >= 3;
    });
    const ratio = passReadability.length / readableTargets.length;
    const readPts = roundPoints(ratio * 5);
    cqEarned += readPts;

    if (ratio >= 1) {
      cqPassed.push(
        `Descriptions and bullet points meet readability guidelines (bullets <= ${bulletMaxWords} words) (5 / 5 pts).`
      );
      passedChecks.push({
        category: 'Content Quality',
        text: 'Bullet points and descriptions follow concise length guidelines.',
      });
    } else {
      const lost = roundPoints(5 - readPts);
      const longBullet = bulletItems.find(
        (b) => countWords(b.text) > bulletMaxWords
      );
      cqFailed.push(
        `${passReadability.length} of ${readableTargets.length} items meet length readability guidelines (bullets <= ${bulletMaxWords} words guideline) (${readPts} / 5 pts).`
      );
      failedChecks.push({
        category: 'Content Quality',
        text: longBullet
          ? `One or more bullet points exceed the ${bulletMaxWords}-word guideline.`
          : 'One or more started descriptions are too brief to convey context.',
      });
      recommendations.push({
        id: 'rec-cq-readability',
        priority: 'Low Priority',
        title: longBullet
          ? `Shorten Long Bullet Points (> ${bulletMaxWords} words)`
          : 'Expand Brief Descriptions with Clear Context',
        sectionId: longBullet?.sectionId || readableTargets[0].sectionId,
        sectionLabel: longBullet?.source || readableTargets[0].source,
        explanation: `Under this application's guideline, keeping bullet points concise (<= ${bulletMaxWords} words) improves scannability.`,
        suggestedAction:
          'Split overly long bullet points or clarify brief descriptions using your actual work details.',
        recoverablePoints: lost,
        suggestionTriggerSection: 'aiSuggestions',
      });
    }
  }

  // Check 4C: Consistent entry formatting across structured entries (5 pts)
  const totalStructuredEntries =
    eduList.length + expList.length + prjList.length + certList.length;

  if (totalStructuredEntries === 0) {
    cqNA.push('Entry formatting consistency check Not Applicable (no structured entries entered).');
    nonApplicableChecks.push({
      category: 'Content Quality',
      text: 'Structured entry date/format check Not Applicable.',
    });
  } else {
    cqApplicableMax += 5;
    const validFormattedEntries =
      eduList.filter((e) => validateEducationEntry(e).isValid).length +
      expList.filter((e) => validateWorkExperienceEntry(e).isValid).length +
      prjList.filter((e) => validateProjectEntry(e).isValid).length +
      certList.filter((e) => validateCertificationEntry(e).isValid).length;

    const ratio = validFormattedEntries / totalStructuredEntries;
    const fmtPts = roundPoints(ratio * 5);
    cqEarned += fmtPts;

    if (ratio >= 1) {
      cqPassed.push(
        `All ${totalStructuredEntries} included entries use consistent date/field formatting (5 / 5 pts).`
      );
      passedChecks.push({
        category: 'Content Quality',
        text: 'All included entries have consistent dates and required fields.',
      });
    } else {
      const lost = roundPoints(5 - fmtPts);
      cqFailed.push(
        `${validFormattedEntries} of ${totalStructuredEntries} entries pass consistent date and required formatting checks (${fmtPts} / 5 pts).`
      );
      failedChecks.push({
        category: 'Content Quality',
        text: 'Inconsistent dates or missing fields found in included entries.',
      });
      recommendations.push({
        id: 'rec-cq-dates',
        priority: 'Medium Priority',
        title: 'Resolve Entry Dates or Formatting Inconsistencies',
        sectionId: expList.some((e) => !validateWorkExperienceEntry(e).isValid)
          ? 'experience'
          : eduList.some((e) => !validateEducationEntry(e).isValid)
            ? 'education'
            : prjList.some((e) => !validateProjectEntry(e).isValid)
              ? 'projects'
              : 'certifications',
        sectionLabel: 'Resume Entries',
        explanation: 'Some entries have missing dates, out-of-order date ranges, or incomplete fields.',
        suggestedAction: 'Review flagged dates and fields in the corresponding Resume Builder section.',
        recoverablePoints: lost,
        suggestionTriggerSection: null,
      });
    }
  }

  const cqCategory = {
    key: 'contentQuality',
    label: 'Content Quality',
    status: cqApplicableMax > 0 ? 'Applicable' : 'Not Applicable',
    earnedPoints: roundPoints(cqEarned),
    applicableMaxPoints: cqApplicableMax,
    maxPoints: 15,
    percentage:
      cqApplicableMax > 0
        ? Math.round((cqEarned / cqApplicableMax) * 100)
        : null,
    passedChecks: cqPassed,
    failedChecks: cqFailed,
    nonApplicableChecks: cqNA,
    calculationSummary:
      cqApplicableMax > 0
        ? `${roundPoints(cqEarned)} / ${cqApplicableMax} applicable points across cleanliness, ${bulletMaxWords}-word readability guideline, and entry formatting consistency.`
        : 'Not Applicable: no prose descriptions, bullets, or structured entries present.',
  };

  // ------------------------------------------------------------
  // 5. Template Structure (15 pts max — actual layout metadata)
  // ------------------------------------------------------------
  const isSingleColumn = templateMeta?.layoutType === 'single-column';
  const omitsPhoto = Boolean(templateMeta?.id === 'ats-oriented');
  const photoRenderedInResume = Boolean(
    pi.includePhoto && pi.profilePhoto && !omitsPhoto
  );

  let tplEarned = 0;
  const tplPassed = [];
  const tplFailed = [];

  if (isSingleColumn) {
    tplEarned += 5;
    tplPassed.push(
      `Template (${templateMeta?.name || 'Classic Professional'}) uses a single-column reading structure (5 / 5 pts).`
    );
    passedChecks.push({
      category: 'Template Structure',
      text: 'Selected template uses a linear single-column reading flow.',
    });
  } else {
    tplFailed.push(
      `Template (${templateMeta?.name || 'Two-Column'}) uses a two-column grid (0 / 5 pts).`
    );
    failedChecks.push({
      category: 'Template Structure',
      text: 'Selected template uses a multi-column layout.',
    });
    recommendations.push({
      id: 'rec-tpl-column',
      priority: 'Medium Priority',
      title: 'Consider a Single-Column Template for Older Parsers',
      sectionId: 'template',
      sectionLabel: 'Template Selection',
      explanation:
        'Complex multi-column layouts may be parsed out of reading order by some recruitment systems (though not all systems struggle with them).',
      suggestedAction:
        'Preview a single-column layout such as Classic Professional, Modern Minimal, or ATS-Oriented.',
      recoverablePoints: 5,
      suggestionTriggerSection: null,
    });
  }

  // Selectable HTML text and standard headings
  tplEarned += 5;
  tplPassed.push(
    'Document renders selectable HTML text with standard section headings (5 / 5 pts).'
  );
  passedChecks.push({
    category: 'Template Structure',
    text: 'Template uses selectable HTML text and standard section headings.',
  });

  // Absence of photo/graphic parsing complexity
  if (!photoRenderedInResume && isSingleColumn) {
    tplEarned += 5;
    tplPassed.push(
      'No embedded profile photograph or multi-column container in the rendered document (5 / 5 pts).'
    );
    passedChecks.push({
      category: 'Template Structure',
      text: 'No embedded image or complex multi-column graphic layout detected.',
    });
  } else if (photoRenderedInResume) {
    tplFailed.push(
      'Embedded profile photograph is enabled in the resume preview (0 / 5 pts).'
    );
    failedChecks.push({
      category: 'Template Structure',
      text: 'Profile photograph is enabled inside the resume document.',
    });
    recommendations.push({
      id: 'rec-tpl-photo',
      priority: 'Low Priority',
      title: 'Disable Profile Photo for Text-Focused Screening',
      sectionId: 'personal',
      sectionLabel: 'Personal Information',
      explanation:
        'Some text-extraction parsers ignore or misread embedded portrait images.',
      suggestedAction:
        'Disable "Include Photo in Resume" in Personal Information or choose a photo-free layout.',
      recoverablePoints: 5,
      suggestionTriggerSection: null,
    });
  } else {
    tplFailed.push(
      'Two-column grid structure introduces additional parsing containers (0 / 5 pts).'
    );
    failedChecks.push({
      category: 'Template Structure',
      text: 'Two-column grid containers add structural complexity.',
    });
  }

  const tplCategory = {
    key: 'templateStructure',
    label: 'Template Structure',
    status: 'Applicable',
    earnedPoints: tplEarned,
    applicableMaxPoints: 15,
    maxPoints: 15,
    percentage: Math.round((tplEarned / 15) * 100),
    passedChecks: tplPassed,
    failedChecks: tplFailed,
    nonApplicableChecks: [],
    calculationSummary: `${tplEarned} / 15 points evaluated from rendered template properties (single-column flow, selectable HTML headings, and absence of photos/complex grids).`,
  };

  // ------------------------------------------------------------
  // 6. Job Description Keyword Match (20 pts max when JD keywords recognized)
  // ------------------------------------------------------------
  const kwResult = matchJobDescriptionToVisibleResume({
    jobDescription,
    resume: safeResume,
  });

  let kwCategory;
  let analysisMode = 'General Resume Readiness';
  let kwEarned = 0;

  if (!kwResult.hasJobDescription) {
    kwCategory = {
      key: 'keywordMatch',
      label: 'Job Description Keyword Match',
      status: 'Not Analyzed',
      earnedPoints: 0,
      applicableMaxPoints: 0,
      maxPoints: 20,
      percentage: null,
      passedChecks: [],
      failedChecks: [],
      nonApplicableChecks: [
        'No job description pasted. Category excluded from overall maximum (General Resume Readiness mode).',
      ],
      calculationSummary:
        'Not Analyzed: paste a job description to compare recognized skills and phrases.',
    };
  } else if (kwResult.recognizedKeywords.length === 0) {
    kwCategory = {
      key: 'keywordMatch',
      label: 'Job Description Keyword Match',
      status: 'Not Analyzed',
      earnedPoints: 0,
      applicableMaxPoints: 0,
      maxPoints: 20,
      percentage: null,
      passedChecks: [],
      failedChecks: [],
      nonApplicableChecks: [
        'No supported keywords recognized in the pasted text. Category excluded from overall maximum.',
      ],
      calculationSummary:
        'Not Analyzed: No supported keywords recognized in the predefined dictionary.',
    };
  } else {
    analysisMode = 'Job-Targeted ATS Readiness';
    const ratio =
      kwResult.matchedKeywords.length / kwResult.recognizedKeywords.length;
    kwEarned = roundPoints(ratio * 20);
    const missingPts = roundPoints(20 - kwEarned);

    const kwPassed =
      kwResult.matchedKeywords.length > 0
        ? [
            `Matched ${kwResult.matchedKeywords.length} of ${kwResult.recognizedKeywords.length} unique recognized keywords (${kwEarned} / 20 pts).`,
          ]
        : [];
    const kwFailed =
      kwResult.missingKeywords.length > 0
        ? [
            `${kwResult.missingKeywords.length} recognized keywords were not found in visible resume sections.`,
          ]
        : [];

    if (kwResult.matchedKeywords.length > 0) {
      passedChecks.push({
        category: 'Job Description Keyword Match',
        text: `${kwResult.matchedKeywords.length} of ${kwResult.recognizedKeywords.length} recognized job description keywords appear in visible resume sections.`,
      });
    }
    if (kwResult.missingKeywords.length > 0) {
      failedChecks.push({
        category: 'Job Description Keyword Match',
        text: `Missing recognized keywords: ${kwResult.missingKeywords.slice(0, 6).join(', ')}${kwResult.missingKeywords.length > 6 ? '...' : ''}.`,
      });
      recommendations.push({
        id: 'rec-kw-missing',
        priority: 'Medium Priority',
        title: 'Review Unmatched Job Description Keywords',
        sectionId: 'skills',
        sectionLabel: 'Skills & Experience',
        explanation: `${kwResult.missingKeywords.length} recognized terms from the job description were not detected in visible sections.`,
        suggestedAction:
          'Only if you genuinely have experience with those skills, add them in Skills, Experience, or Projects.',
        recoverablePoints: missingPts,
        suggestionTriggerSection: 'aiSuggestions',
      });
    }

    kwCategory = {
      key: 'keywordMatch',
      label: 'Job Description Keyword Match',
      status: 'Applicable',
      earnedPoints: kwEarned,
      applicableMaxPoints: 20,
      maxPoints: 20,
      percentage: Math.round(kwResult.matchPercentage),
      passedChecks: kwPassed,
      failedChecks: kwFailed,
      nonApplicableChecks: [],
      calculationSummary: `(${kwResult.matchedKeywords.length} matched / ${kwResult.recognizedKeywords.length} unique recognized) × 20 = ${kwEarned} / 20 points.`,
    };
  }

  // ------------------------------------------------------------
  // Final Score Aggregation
  // ------------------------------------------------------------
  const categoryScores = [
    piCategory,
    compCategory,
    sqCategory,
    cqCategory,
    tplCategory,
    kwCategory,
  ];

  const earnedPointsRaw = categoryScores.reduce(
    (sum, cat) =>
      cat.status === 'Applicable' ? sum + cat.earnedPoints : sum,
    0
  );
  const applicableMaximumPoints = categoryScores.reduce(
    (sum, cat) =>
      cat.status === 'Applicable' ? sum + cat.applicableMaxPoints : sum,
    0
  );

  const earnedPoints = roundPoints(earnedPointsRaw);
  const overallScore =
    applicableMaximumPoints > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((earnedPoints / applicableMaximumPoints) * 100))
        )
      : null;

  return {
    analysisStatus: overallScore !== null ? 'complete' : 'not_analyzed',
    overallScore,
    readinessBand: overallScore !== null ? getScoreReadinessBand(overallScore) : null,
    analysisMode: overallScore !== null ? analysisMode : 'Not Analyzed',
    earnedPoints,
    applicableMaximumPoints,
    categoryScores,
    passedChecks,
    failedChecks,
    nonApplicableChecks,
    matchedKeywords: kwResult.matchedKeywords,
    missingKeywords: kwResult.missingKeywords,
    recognizedKeywords: kwResult.recognizedKeywords,
    keywordMatchPercentage:
      kwResult.matchPercentage !== null
        ? Math.round(kwResult.matchPercentage)
        : null,
    recommendations,
    analyzedAt: new Date().toISOString(),
    scoringVersion: ATS_SCORING_VERSION,
    resumeFingerprint: fp.resumeFingerprint,
    jobDescriptionHash: fp.jobDescriptionHash,
    fullFingerprint: fp.fullFingerprint,
    targetJobRole: (targetJobRole || '').trim(),
    hasJobDescription: kwResult.hasJobDescription,
  };
}
