import {
  buildRuleBasedSummaries,
  buildRuleBasedObjectives,
} from '../data/summaryTemplates.js';
import {
  analyzeTextGrammarAndFormatting,
  improveBulletWithRules,
  improveProjectDescriptionWithRules,
} from '../utils/textImprovement.js';

/**
 * Strips sensitive personal identifiers (email, phone, photo, credential IDs)
 * before passing resume data to the suggestion engine.
 */
export function sanitizeResumeForSuggestions(resume) {
  const r = resume && typeof resume === 'object' ? resume : {};
  return {
    id: r.id || '',
    professionalTitle: r.personalInformation?.professionalTitle?.trim() || '',
    professionalSummary: r.professionalSummary || '',
    careerObjective: r.careerObjective || '',
    education: Array.isArray(r.education) ? r.education : [],
    workExperience: Array.isArray(r.workExperience) ? r.workExperience : [],
    skills: r.skills || {},
    projects: Array.isArray(r.projects) ? r.projects : [],
    certifications: Array.isArray(r.certifications) ? r.certifications : [],
    skippedSections: r.skippedSections || {},
  };
}

function summarizeEducation(education, isSkipped) {
  if (isSkipped || !Array.isArray(education) || education.length === 0) {
    return '';
  }
  const first = education[0];
  const qual =
    first.qualification === 'Other'
      ? (first.customQualification || '').trim()
      : (first.qualification || '').trim();
  const field = (first.fieldOfStudy || '').trim();
  if (qual && field) return `${qual} in ${field}`;
  return qual || field || (first.institutionName || '').trim();
}

function extractTopSkills(skills, isSkipped) {
  if (isSkipped || !skills || typeof skills !== 'object') return [];
  const tech = Array.isArray(skills.technicalSkills)
    ? skills.technicalSkills.map((s) => s.name).filter(Boolean)
    : [];
  const tools = Array.isArray(skills.toolsAndTechnologies)
    ? skills.toolsAndTechnologies.map((s) => s.name).filter(Boolean)
    : [];
  return [...tech, ...tools];
}

function createCard({
  id,
  category,
  sourceSection,
  targetSection,
  targetEntryId = null,
  targetField,
  targetIndex = null,
  originalContent = '',
  suggestedContent,
  reason,
  advisoryOnly = false,
}) {
  return {
    id,
    category,
    sourceSection,
    targetSection,
    targetEntryId,
    targetField,
    targetIndex,
    originalContent,
    suggestedContent,
    reason,
    advisoryOnly,
  };
}

/**
 * Deterministic frontend rule-based suggestion provider.
 * Implements the standard provider contract so a real backend AI provider
 * can be plugged in during a future module without changing UI components.
 */
export function createRuleBasedSuggestionProvider() {
  return {
    metadata: {
      mode: 'rule-based',
      label: 'Frontend Demo – Rule-Based Suggestions',
      isAiModelConnected: false,
    },

    generateSuggestions({ category, resume, preferences, context = {} }) {
      const safeResume = sanitizeResumeForSuggestions(resume);
      const prefs = preferences || {};
      const roleLabel =
        (prefs.targetJobRole || '').trim() || safeResume.professionalTitle;
      const careerLevel = prefs.careerLevel || 'Not Specified';
      const careerGoal = (prefs.careerGoal || '').trim();

      const educationSummary = summarizeEducation(
        safeResume.education,
        safeResume.skippedSections.education
      );
      const topSkills = extractTopSkills(
        safeResume.skills,
        safeResume.skippedSections.skills
      );
      const experienceRoles = safeResume.skippedSections.workExperience
        ? []
        : safeResume.workExperience
            .map((e) => (e?.jobTitle || '').trim())
            .filter(Boolean);
      const projectTitles = safeResume.skippedSections.projects
        ? []
        : safeResume.projects
            .map((p) => (p?.title || '').trim())
            .filter(Boolean);
      const certCount = safeResume.skippedSections.certifications
        ? 0
        : safeResume.certifications.filter((c) => (c?.name || '').trim()).length;

      // 1. Professional Summary
      if (category === 'professionalSummary') {
        const hasEnough =
          Boolean(roleLabel) ||
          Boolean(educationSummary) ||
          topSkills.length > 0 ||
          experienceRoles.length > 0 ||
          projectTitles.length > 0;

        if (!hasEnough) {
          return {
            status: 'insufficient_info',
            message:
              'Add at least a Target Job Role, Education, Skills, Work Experience, or Projects before generating summary suggestions.',
            suggestions: [],
          };
        }

        const templates = buildRuleBasedSummaries({
          roleLabel,
          careerLevel,
          educationSummary,
          experienceRoles,
          topSkills,
          projectTitles,
          certCount,
        });

        if (templates.length === 0) {
          return {
            status: 'no_suggestions',
            message:
              'Insufficient details to construct distinct summaries. Add more skills or education/project entries.',
            suggestions: [],
          };
        }

        return {
          status: 'available',
          suggestions: templates.map((tpl, idx) =>
            createCard({
              id: `sug_summary_${idx}_${Date.now()}`,
              category: 'Professional Summary',
              sourceSection: 'Profile, Education, Skills & Projects',
              targetSection: 'summary',
              targetField: 'professionalSummary',
              originalContent: safeResume.professionalSummary,
              suggestedContent: tpl.text,
              reason: `${tpl.variant}: ${tpl.reason}`,
            })
          ),
        };
      }

      // 2. Career Objective
      if (category === 'careerObjective') {
        const hasEnough =
          Boolean(roleLabel) ||
          Boolean(careerGoal) ||
          Boolean(educationSummary) ||
          topSkills.length > 0;

        if (!hasEnough) {
          return {
            status: 'insufficient_info',
            message:
              'Enter a Target Job Role, Career Goal, Education, or Skills to generate rule-based career objective options.',
            suggestions: [],
          };
        }

        const templates = buildRuleBasedObjectives({
          roleLabel,
          careerLevel,
          careerGoal,
          educationSummary,
          topSkills,
          projectTitles,
        });

        return {
          status: templates.length > 0 ? 'available' : 'no_suggestions',
          message:
            templates.length === 0
              ? 'No career objective suggestions could be generated from current fields.'
              : '',
          suggestions: templates.map((tpl, idx) =>
            createCard({
              id: `sug_obj_${idx}_${Date.now()}`,
              category: 'Career Objective',
              sourceSection: 'Target Role, Education & Skills',
              targetSection: 'objective',
              targetField: 'careerObjective',
              originalContent: safeResume.careerObjective,
              suggestedContent: tpl.text,
              reason: `${tpl.variant}: ${tpl.reason}`,
            })
          ),
        };
      }

      // 3. Work Experience Improvement
      if (category === 'workExperience') {
        if (safeResume.skippedSections.workExperience) {
          return {
            status: 'insufficient_info',
            message:
              'Work Experience is currently marked as skipped (Fresher). Restore Work Experience to review bullet-point improvements.',
            suggestions: [],
          };
        }
        if (safeResume.workExperience.length === 0) {
          return {
            status: 'insufficient_info',
            message:
              'Add at least one Work Experience entry with responsibility or achievement bullet points first.',
            suggestions: [],
          };
        }

        const selectedEntry =
          safeResume.workExperience.find(
            (e) => e.id === context.selectedEntryId
          ) || safeResume.workExperience[0];

        const bullets = [
          ...(selectedEntry.responsibilities || []).map((text, idx) => ({
            field: 'responsibilities',
            idx,
            text,
          })),
          ...(selectedEntry.achievements || []).map((text, idx) => ({
            field: 'achievements',
            idx,
            text,
          })),
        ].filter((b) => typeof b.text === 'string' && b.text.trim().length > 0);

        if (bullets.length === 0) {
          return {
            status: 'insufficient_info',
            message: `Add responsibility or achievement bullet points under "${selectedEntry.jobTitle || selectedEntry.companyName || 'this role'}" to check for formatting and verb improvements.`,
            suggestions: [],
          };
        }

        const targetBullets =
          typeof context.selectedBulletIndex === 'number' &&
          bullets[context.selectedBulletIndex]
            ? [bullets[context.selectedBulletIndex]]
            : bullets;

        const suggestions = [];
        for (const item of targetBullets) {
          const improved = improveBulletWithRules(item.text);
          if (improved) {
            suggestions.push(
              createCard({
                id: `sug_exp_${selectedEntry.id}_${item.field}_${item.idx}`,
                category: 'Work Experience Improvement',
                sourceSection: `Work Experience: ${selectedEntry.jobTitle || selectedEntry.companyName}`,
                targetSection: 'workExperience',
                targetEntryId: selectedEntry.id,
                targetField: item.field,
                targetIndex: item.idx,
                originalContent: item.text,
                suggestedContent: improved.suggested,
                reason: improved.reasons.join(' '),
              })
            );
          }
        }

        if (suggestions.length === 0) {
          return {
            status: 'no_suggestions',
            message:
              'Your selected work experience bullet points already pass our rule-based formatting and verb checks.',
            suggestions: [],
          };
        }

        return { status: 'available', suggestions };
      }

      // 4. Project Description Improvement
      if (category === 'projectDescription') {
        if (safeResume.skippedSections.projects) {
          return {
            status: 'insufficient_info',
            message:
              'Projects section is currently skipped. Restore Projects to generate project description or bullet improvements.',
            suggestions: [],
          };
        }
        if (safeResume.projects.length === 0) {
          return {
            status: 'insufficient_info',
            message:
              'Add at least one Project entry with a description or bullet points first.',
            suggestions: [],
          };
        }

        const selectedProject =
          safeResume.projects.find((p) => p.id === context.selectedProjectId) ||
          safeResume.projects[0];

        const suggestions = [];
        if (
          selectedProject.description &&
          selectedProject.description.trim().length > 0
        ) {
          const descImproved = improveProjectDescriptionWithRules(
            selectedProject.description,
            selectedProject.status
          );
          if (descImproved) {
            suggestions.push(
              createCard({
                id: `sug_prj_desc_${selectedProject.id}`,
                category: 'Project Description Improvement',
                sourceSection: `Project: ${selectedProject.title || 'Untitled'}`,
                targetSection: 'projects',
                targetEntryId: selectedProject.id,
                targetField: 'description',
                originalContent: selectedProject.description,
                suggestedContent: descImproved.suggested,
                reason: descImproved.reasons.join(' '),
              })
            );
          }
        }

        ['keyFeatures', 'contributions', 'achievements'].forEach((field) => {
          const list = Array.isArray(selectedProject[field])
            ? selectedProject[field]
            : [];
          list.forEach((bullet, idx) => {
            if (!bullet || !bullet.trim()) return;
            const improved = improveBulletWithRules(bullet);
            if (improved) {
              suggestions.push(
                createCard({
                  id: `sug_prj_${selectedProject.id}_${field}_${idx}`,
                  category: 'Project Description Improvement',
                  sourceSection: `Project (${selectedProject.title || 'Untitled'}) – ${field}`,
                  targetSection: 'projects',
                  targetEntryId: selectedProject.id,
                  targetField: field,
                  targetIndex: idx,
                  originalContent: bullet,
                  suggestedContent: improved.suggested,
                  reason: improved.reasons.join(' '),
                })
              );
            }
          });
        });

        const hasAnyProjectText =
          Boolean(selectedProject.description?.trim()) ||
          (selectedProject.keyFeatures || []).some((b) => b?.trim()) ||
          (selectedProject.contributions || []).some((b) => b?.trim()) ||
          (selectedProject.achievements || []).some((b) => b?.trim());

        if (!hasAnyProjectText) {
          return {
            status: 'insufficient_info',
            message: `Add a description, key features, or contributions for "${selectedProject.title || 'this project'}" first.`,
            suggestions: [],
          };
        }

        if (suggestions.length === 0) {
          return {
            status: 'no_suggestions',
            message:
              'Your selected project text already passes our rule-based formatting and clarity checks.',
            suggestions: [],
          };
        }

        return { status: 'available', suggestions };
      }

      // 5. Grammar & Formatting Check across resume text
      if (category === 'grammarAndFormatting') {
        const candidates = [];

        if (safeResume.professionalSummary?.trim()) {
          candidates.push({
            sourceSection: 'Professional Summary',
            targetSection: 'summary',
            targetField: 'professionalSummary',
            text: safeResume.professionalSummary,
            isBullet: false,
          });
        }
        if (safeResume.careerObjective?.trim()) {
          candidates.push({
            sourceSection: 'Career Objective',
            targetSection: 'objective',
            targetField: 'careerObjective',
            text: safeResume.careerObjective,
            isBullet: false,
          });
        }

        if (!safeResume.skippedSections.workExperience) {
          safeResume.workExperience.forEach((exp) => {
            ['responsibilities', 'achievements'].forEach((field) => {
              (exp[field] || []).forEach((bullet, idx) => {
                if (typeof bullet === 'string') {
                  candidates.push({
                    sourceSection: `Work Experience (${exp.jobTitle || exp.companyName || 'Role'})`,
                    targetSection: 'workExperience',
                    targetEntryId: exp.id,
                    targetField: field,
                    targetIndex: idx,
                    text: bullet,
                    isBullet: true,
                  });
                }
              });
            });
          });
        }

        if (!safeResume.skippedSections.projects) {
          safeResume.projects.forEach((prj) => {
            if (prj.description?.trim()) {
              candidates.push({
                sourceSection: `Project (${prj.title || 'Project'})`,
                targetSection: 'projects',
                targetEntryId: prj.id,
                targetField: 'description',
                text: prj.description,
                isBullet: false,
              });
            }
            ['keyFeatures', 'contributions', 'achievements'].forEach((field) => {
              (prj[field] || []).forEach((bullet, idx) => {
                if (typeof bullet === 'string') {
                  candidates.push({
                    sourceSection: `Project (${prj.title || 'Project'})`,
                    targetSection: 'projects',
                    targetEntryId: prj.id,
                    targetField: field,
                    targetIndex: idx,
                    text: bullet,
                    isBullet: true,
                  });
                }
              });
            });
          });
        }

        if (candidates.length === 0) {
          return {
            status: 'insufficient_info',
            message:
              'Add text in Summary, Objective, Work Experience, or Projects to run rule-based grammar and formatting checks.',
            suggestions: [],
          };
        }

        const suggestions = [];
        candidates.forEach((item, idx) => {
          const analysis = analyzeTextGrammarAndFormatting(item.text, {
            isBullet: item.isBullet,
          });
          if (analysis.issues.length > 0 && !analysis.isEmpty) {
            const hasAutoFix = analysis.cleanedText !== item.text;
            const issuesSummary = analysis.issues
              .map((i) => `${i.issue}: ${i.explanation}`)
              .join(' ');
            suggestions.push(
              createCard({
                id: `sug_gram_${idx}_${item.targetSection}`,
                category: 'Grammar & Formatting',
                sourceSection: item.sourceSection,
                targetSection: item.targetSection,
                targetEntryId: item.targetEntryId || null,
                targetField: item.targetField,
                targetIndex: item.targetIndex ?? null,
                originalContent: item.text,
                suggestedContent: analysis.cleanedText,
                reason: issuesSummary,
                advisoryOnly: !hasAutoFix,
              })
            );
          }
        });

        if (suggestions.length === 0) {
          return {
            status: 'no_suggestions',
            message:
              'No rule-based grammar or formatting issues detected across your entered resume text.',
            suggestions: [],
          };
        }

        return { status: 'available', suggestions };
      }

      return {
        status: 'no_suggestions',
        message: 'Select a supported suggestion category.',
        suggestions: [],
      };
    },
  };
}

let activeProvider = createRuleBasedSuggestionProvider();

export function getSuggestionService() {
  return activeProvider;
}
