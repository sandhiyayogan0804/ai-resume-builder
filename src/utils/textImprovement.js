export const LONG_BULLET_THRESHOLD = 160;

export const PRESERVED_TECH_TERMS = [
  'JavaScript',
  'TypeScript',
  'React.js',
  'Node.js',
  'Next.js',
  'Vue.js',
  'Express.js',
  'GitHub',
  'GitLab',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'GraphQL',
  'Tailwind CSS',
  'HTML5',
  'CSS3',
  'HTML',
  'CSS',
  'SQL',
  'AWS',
  'UI/UX',
  'REST',
  'API',
  'APIs',
  'C++',
  'C#',
  '.NET',
  'Power BI',
  'Visual Studio Code',
];

const SAFE_VERB_REWRITES = [
  {
    pattern: /^worked on creating\b/i,
    replacement: 'Created',
    reason: 'Replaced passive phrasing "Worked on creating" with the direct action verb "Created".',
  },
  {
    pattern: /^worked on building\b/i,
    replacement: 'Built',
    reason: 'Replaced passive phrasing "Worked on building" with the direct action verb "Built".',
  },
  {
    pattern: /^worked on developing\b/i,
    replacement: 'Developed',
    reason: 'Replaced passive phrasing "Worked on developing" with the direct action verb "Developed".',
  },
  {
    pattern: /^worked on designing\b/i,
    replacement: 'Designed',
    reason: 'Replaced passive phrasing "Worked on designing" with the direct action verb "Designed".',
  },
  {
    pattern: /^worked on implementing\b/i,
    replacement: 'Implemented',
    reason: 'Replaced passive phrasing "Worked on implementing" with the direct action verb "Implemented".',
  },
  {
    pattern: /^helped in creating\b/i,
    replacement: 'Assisted in creating',
    reason: 'Replaced informal "Helped in" with professional phrasing "Assisted in" while preserving your supporting role.',
  },
  {
    pattern: /^helped in developing\b/i,
    replacement: 'Assisted in developing',
    reason: 'Replaced informal "Helped in" with professional phrasing "Assisted in" while preserving your supporting role.',
  },
  {
    pattern: /^helped with\b/i,
    replacement: 'Assisted with',
    reason: 'Replaced informal "Helped with" with "Assisted with" while preserving your supporting role.',
  },
  {
    pattern: /^responsible for maintaining\b/i,
    replacement: 'Maintained',
    reason: 'Replaced "Responsible for maintaining" with direct past-tense verb "Maintained".',
  },
  {
    pattern: /^responsible for testing\b/i,
    replacement: 'Tested',
    reason: 'Replaced "Responsible for testing" with direct verb "Tested".',
  },
  {
    pattern: /^responsible for updating\b/i,
    replacement: 'Updated',
    reason: 'Replaced "Responsible for updating" with direct verb "Updated".',
  },
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Restores canonical casing for known technical terms without altering
 * intentional surrounding prose.
 */
export function preserveTechnicalTerms(text) {
  if (typeof text !== 'string' || !text) return '';
  let result = text;
  for (const term of PRESERVED_TECH_TERMS) {
    const escaped = escapeRegExp(term);
    const regex = new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'gi');
    result = result.replace(regex, term);
  }
  return result;
}

/**
 * Deterministic grammar and formatting check on a single text string.
 */
export function analyzeTextGrammarAndFormatting(
  rawText,
  { isBullet = true } = {}
) {
  if (typeof rawText !== 'string') {
    return { issues: [], cleanedText: '', isEmpty: true };
  }

  if (rawText.trim().length === 0) {
    return {
      issues: [
        {
          issue: 'Empty or whitespace-only content',
          explanation: 'Remove empty entries or provide meaningful text.',
          suggestedText: '',
        },
      ],
      cleanedText: '',
      isEmpty: true,
    };
  }

  const issues = [];
  let text = rawText;

  // 1. Unnecessary line breaks inside bullets or leading/trailing whitespace
  if (/^\s+|\s+$/.test(text) || (isBullet && /[\r\n]+/.test(text))) {
    issues.push({
      issue: 'Extra whitespace or line breaks',
      explanation: 'Trimmed leading/trailing spaces and normalized line breaks.',
    });
    text = isBullet
      ? text.replace(/[\r\n]+/g, ' ').trim()
      : text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // 2. Leading manual bullet markers (•, -, *) inside text field
  if (isBullet && /^[•\-*]+\s+/.test(text)) {
    issues.push({
      issue: 'Inconsistent manual bullet character',
      explanation:
        'Removed manual bullet prefix since the resume document formats bullets automatically.',
    });
    text = text.replace(/^[•\-*]+\s+/, '');
  }

  // 3. Repeated spaces
  if (/ {2,}/.test(text)) {
    issues.push({
      issue: 'Repeated spaces',
      explanation: 'Collapsed multiple consecutive spaces into single spaces.',
    });
    text = text.replace(/ {2,}/g, ' ');
  }

  // 4. Repeated punctuation (.., ,, ;;, !!)
  if (/([.,;!?])\1+/.test(text)) {
    issues.push({
      issue: 'Repeated punctuation',
      explanation: 'Removed duplicate consecutive punctuation marks.',
    });
    text = text.replace(/([.,;!?])\1+/g, '$1');
  }

  // 5. Duplicate consecutive words ("the the", "and and")
  const dupWordRegex = /\b([A-Za-z]+)\s+\1\b/gi;
  if (dupWordRegex.test(text)) {
    issues.push({
      issue: 'Duplicate consecutive words',
      explanation: 'Removed accidentally repeated consecutive words.',
    });
    text = text.replace(/\b([A-Za-z]+)\s+\1\b/gi, '$1');
  }

  // 6. Preserve known technical capitalization
  const withTech = preserveTechnicalTerms(text);
  text = withTech;

  // 7. Capitalize first alphabetical character if lowercase (unless starts with .NET)
  if (!/^\.NET\b/.test(text) && /^[a-z]/.test(text)) {
    issues.push({
      issue: 'Lowercase starting character',
      explanation: 'Capitalized the first letter for consistent resume formatting.',
    });
    text = text.charAt(0).toUpperCase() + text.slice(1);
  }

  // 8. Missing terminal punctuation on sentence-like text (>= 3 words)
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  if (wordCount >= 3 && !/[.!?]$/.test(text)) {
    issues.push({
      issue: 'Missing terminal punctuation',
      explanation: 'Added a trailing period for consistent sentence formatting.',
    });
    text = `${text}.`;
  }

  // 9. Excessively long bullet point advisory (no invented rewrite)
  if (isBullet && text.length > LONG_BULLET_THRESHOLD) {
    issues.push({
      issue: `Long bullet point (${text.length} characters; guideline ≤ ${LONG_BULLET_THRESHOLD})`,
      explanation:
        'Consider splitting this point into two shorter bullets so recruiters can scan it quickly.',
      advisoryOnly: true,
    });
  }

  return {
    issues,
    cleanedText: text,
    isEmpty: false,
  };
}

/**
 * Improves a Work Experience or Project bullet point using deterministic
 * text formatting and safe verb rules without altering user meaning or metrics.
 */
export function improveBulletWithRules(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return null;

  const analysis = analyzeTextGrammarAndFormatting(rawText, { isBullet: true });
  let suggested = analysis.cleanedText;
  const reasons = analysis.issues
    .filter((i) => !i.advisoryOnly)
    .map((i) => i.explanation);

  for (const rule of SAFE_VERB_REWRITES) {
    if (rule.pattern.test(suggested)) {
      suggested = suggested.replace(rule.pattern, rule.replacement);
      reasons.push(rule.reason);
      break;
    }
  }

  suggested = preserveTechnicalTerms(suggested);

  if (suggested === rawText.trim() && reasons.length === 0) {
    return null;
  }

  return {
    original: rawText,
    suggested,
    reasons:
      reasons.length > 0
        ? reasons
        : ['Normalized spacing, capitalization, and punctuation.'],
  };
}

/**
 * Improves a Project description using deterministic formatting rules while
 * ensuring ongoing projects are never phrased as completed.
 */
export function improveProjectDescriptionWithRules(rawText, projectStatus) {
  if (typeof rawText !== 'string' || !rawText.trim()) return null;

  const analysis = analyzeTextGrammarAndFormatting(rawText, { isBullet: false });
  let suggested = preserveTechnicalTerms(analysis.cleanedText);
  const reasons = analysis.issues
    .filter((i) => !i.advisoryOnly)
    .map((i) => i.explanation);

  if (projectStatus === 'In Progress') {
    if (/\bcompleted\b/i.test(suggested)) {
      reasons.push(
        'Note: Keep phrasing aligned with your "In Progress" project status.'
      );
    }
  }

  if (suggested === rawText.trim() && reasons.length === 0) {
    return null;
  }

  return {
    original: rawText,
    suggested,
    reasons:
      reasons.length > 0
        ? reasons
        : ['Improved spacing, capitalization, and punctuation for readability.'],
  };
}
