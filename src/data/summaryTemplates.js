export const TARGET_JOB_ROLE_OPTIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Software Developer',
  'Data Analyst',
  'UI/UX Designer',
  'Digital Marketing Executive',
  'Graduate Trainee',
  'Other',
];

export const CAREER_LEVEL_OPTIONS = [
  'Not Specified',
  'Fresher / Student',
  'Entry Level',
  'Experienced Professional',
  'Career Transition',
];

export const INTRODUCTION_TYPE_OPTIONS = [
  'Professional Summary',
  'Career Objective',
  'None',
];

/**
 * Deterministic rule-based summary builder helpers using strictly user-entered
 * resume fields without inventing experience, years, or unsupported claims.
 */
export function buildRuleBasedSummaries({
  roleLabel,
  careerLevel,
  educationSummary,
  experienceRoles,
  topSkills,
  projectTitles,
  certCount,
}) {
  const results = [];
  const isFresherOrStudent =
    careerLevel === 'Fresher / Student' ||
    (experienceRoles.length === 0 && Boolean(educationSummary));

  const skillPhrase =
    topSkills.length > 0 ? topSkills.slice(0, 5).join(', ') : '';
  const projectPhrase =
    projectTitles.length > 0 ? projectTitles.slice(0, 2).join(' and ') : '';
  const expPhrase =
    experienceRoles.length > 0 ? experienceRoles.slice(0, 2).join(' and ') : '';

  // 1. Concise Summary
  if (roleLabel || educationSummary || skillPhrase) {
    const parts = [];
    if (isFresherOrStudent) {
      const subject = educationSummary
        ? `${educationSummary} candidate`
        : roleLabel
          ? `Aspiring ${roleLabel}`
          : 'Motivated graduate';
      parts.push(
        roleLabel && educationSummary
          ? `${subject} pursuing ${roleLabel} opportunities.`
          : `${subject} focused on building clear, reliable work.`
      );
    } else if (roleLabel && expPhrase) {
      parts.push(
        `${roleLabel} with hands-on experience as ${expPhrase}.`
      );
    } else if (roleLabel) {
      parts.push(`Focused ${roleLabel} committed to structured execution.`);
    } else if (expPhrase) {
      parts.push(`Professional with experience working as ${expPhrase}.`);
    }

    if (skillPhrase) {
      parts.push(`Skilled in ${skillPhrase}.`);
    }
    if (projectPhrase && isFresherOrStudent) {
      parts.push(`Completed practical project work including ${projectPhrase}.`);
    }

    if (parts.length > 0) {
      results.push({
        variant: 'Concise Summary',
        text: parts.join(' '),
        reason:
          'Synthesizes your target role, primary background, and entered skills concisely.',
      });
    }
  }

  // 2. Skills-Focused Summary (requires skills + role/education/projects)
  if (skillPhrase && (roleLabel || educationSummary || projectPhrase)) {
    const sentences = [];
    if (roleLabel) {
      sentences.push(
        `Detail-oriented ${roleLabel} bringing practical capability in ${skillPhrase}.`
      );
    } else {
      sentences.push(
        `Hands-on applicant with practical capability in ${skillPhrase}.`
      );
    }

    if (projectPhrase) {
      sentences.push(
        `Applied these skills across projects such as ${projectPhrase}.`
      );
    } else if (educationSummary) {
      sentences.push(`Supported by academic foundation in ${educationSummary}.`);
    }

    if (certCount > 0) {
      sentences.push(
        `Supplemented by ${certCount} completed ${certCount === 1 ? 'certification' : 'certifications'}.`
      );
    }

    results.push({
      variant: 'Skills-Focused Summary',
      text: sentences.join(' '),
      reason:
        'Highlights your user-entered technical and practical skills upfront.',
    });
  }

  // 3. Experience-Focused or Education-Focused Summary
  if (expPhrase && !isFresherOrStudent) {
    const sentences = [
      `Experienced in ${expPhrase}${roleLabel ? ` with a focus on ${roleLabel} responsibilities` : ''}.`,
    ];
    if (skillPhrase) {
      sentences.push(`Core competencies include ${skillPhrase}.`);
    }
    if (educationSummary) {
      sentences.push(`Holds academic background in ${educationSummary}.`);
    }
    results.push({
      variant: 'Experience-Focused Summary',
      text: sentences.join(' '),
      reason:
        'Centers on the actual job roles and responsibilities you entered.',
    });
  } else if (educationSummary) {
    const sentences = [
      `${educationSummary} student/graduate${roleLabel ? ` preparing for ${roleLabel} roles` : ''}.`,
    ];
    if (projectPhrase) {
      sentences.push(`Demonstrated applied learning through ${projectPhrase}.`);
    }
    if (skillPhrase) {
      sentences.push(`Familiar with ${skillPhrase}.`);
    }
    results.push({
      variant: 'Education-Focused Summary',
      text: sentences.join(' '),
      reason:
        'Emphasizes your actual educational qualification and academic projects without inventing work experience.',
    });
  }

  return results.slice(0, 3);
}

/**
 * Deterministic rule-based Career Objective generator for students, freshers,
 * and career-transition applicants using strictly provided information.
 */
export function buildRuleBasedObjectives({
  roleLabel,
  careerLevel,
  careerGoal,
  educationSummary,
  topSkills,
  projectTitles,
}) {
  const results = [];
  const skillPhrase =
    topSkills.length > 0 ? topSkills.slice(0, 4).join(', ') : '';
  const projectPhrase =
    projectTitles.length > 0 ? projectTitles.slice(0, 2).join(' and ') : '';
  const goalClause = careerGoal ? careerGoal.trim().replace(/\.$/, '') : '';

  if (!roleLabel && !goalClause && !educationSummary && !skillPhrase) {
    return results;
  }

  // Variant 1: Role & Education / Skills Objective
  {
    const parts = [];
    const roleTarget = roleLabel
      ? `${careerLevel === 'Fresher / Student' ? 'an entry-level ' : ''}${roleLabel} position`
      : 'a suitable role';

    if (educationSummary) {
      parts.push(`Seeking ${roleTarget} to apply my ${educationSummary} background`);
    } else {
      parts.push(`Seeking ${roleTarget}`);
    }

    if (skillPhrase) {
      parts[0] += ` and skills in ${skillPhrase}.`;
    } else {
      parts[0] += '.';
    }

    if (goalClause) {
      parts.push(`Focused on ${goalClause.charAt(0).toLowerCase() + goalClause.slice(1)}.`);
    } else if (projectPhrase) {
      parts.push(`Aiming to contribute effectively through practical experience gained from ${projectPhrase}.`);
    }

    results.push({
      variant: 'Structured Career Objective',
      text: parts.join(' '),
      reason:
        'Connects your target role with your actual qualification, skills, and stated goal.',
    });
  }

  // Variant 2: Growth & Contribution Objective (when goal or skills exist)
  if (goalClause || skillPhrase || roleLabel) {
    const line1 = roleLabel
      ? `To begin or advance my career as a ${roleLabel}${skillPhrase ? ` utilizing ${skillPhrase}` : ''}.`
      : `To contribute my capabilities in ${skillPhrase || 'a collaborative team environment'}.`;

    const line2 = goalClause
      ? `Committed to ${goalClause.charAt(0).toLowerCase() + goalClause.slice(1)} while continuing to learn from real-world challenges.`
      : 'Eager to support team goals, maintain high quality standards, and continue growing professionally.';

    results.push({
      variant: 'Goal-Oriented Objective',
      text: `${line1} ${line2}`,
      reason:
        'Frames your career objective concisely without claiming unverified experience.',
    });
  }

  return results;
}
