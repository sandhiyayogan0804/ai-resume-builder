import {
  TECHNICAL_SKILL_SUGGESTIONS,
  TOOLS_SUGGESTIONS,
  TARGET_ROLE_SUGGESTIONS,
} from './skillSuggestions.js';

/**
 * Curated technical, tool, methodology, and professional skill phrases
 * for transparent, deterministic frontend job-description keyword matching.
 * Does not claim to recognize every industry or employer requirement.
 */
export const CURATED_KEYWORD_TERMS = [
  'Node.js',
  'Express.js',
  'Next.js',
  'Vue.js',
  'Angular',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'SQLite',
  'REST API',
  'GraphQL',
  'AWS',
  'Azure',
  'Google Cloud',
  'Docker',
  'Kubernetes',
  'CI/CD',
  'Agile',
  'Scrum',
  'Jest',
  'Vitest',
  'Cypress',
  'Playwright',
  'Linux',
  'C#',
  '.NET',
  'Spring Boot',
  'Django',
  'Flask',
  'FastAPI',
  'Redux',
  'Webpack',
  'Vite',
  'UI/UX',
  'Wireframing',
  'Prototyping',
  'Responsive Design',
  'Accessibility',
  'WCAG',
  'SEO',
  'Google Analytics',
  'Unit Testing',
  'Data Structures',
  'Algorithms',
  'Object-Oriented Programming',
  'Machine Learning',
  'Deep Learning',
  'Data Visualization',
  'Tableau',
  'Power BI',
  'Project Management',
  'Communication',
  'Problem Solving',
  'Teamwork',
  'Leadership',
  'Time Management',
];

/**
 * Explicit alias lists (case-insensitive) preserving boundaries so distinct terms
 * such as "Java" vs "JavaScript" or "C" vs "CSS" never cross-match.
 */
export const KEYWORD_ALIASES = {
  'React.js': ['react.js', 'reactjs', 'react'],
  'Node.js': ['node.js', 'nodejs'],
  'Express.js': ['express.js', 'expressjs'],
  'Next.js': ['next.js', 'nextjs'],
  'Vue.js': ['vue.js', 'vuejs'],
  JavaScript: ['javascript', 'ecmascript'],
  TypeScript: ['typescript'],
  HTML: ['html', 'html5'],
  CSS: ['css', 'css3'],
  'Tailwind CSS': ['tailwind css', 'tailwindcss'],
  PostgreSQL: ['postgresql', 'postgres'],
  'REST API': ['rest api', 'rest apis', 'restful api', 'restful apis'],
  'CI/CD': ['ci/cd', 'ci cd'],
  'Unit Testing': ['unit testing', 'unit test', 'unit tests'],
  'Object-Oriented Programming': ['object-oriented programming', 'oop'],
  'Google Cloud': ['google cloud', 'gcp'],
  'Visual Studio Code': ['visual studio code', 'vs code', 'vscode'],
};

export function buildKeywordDictionaryList(resumeSkills) {
  const map = new Map();

  const register = (term) => {
    const trimmed = typeof term === 'string' ? term.trim() : '';
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!map.has(key)) {
      map.set(key, trimmed);
    }
  };

  TECHNICAL_SKILL_SUGGESTIONS.forEach(register);
  TOOLS_SUGGESTIONS.forEach(register);
  CURATED_KEYWORD_TERMS.forEach(register);

  TARGET_ROLE_SUGGESTIONS.forEach((roleGroup) => {
    roleGroup.suggestions.forEach((s) => {
      register(s.name);
    });
  });

  if (resumeSkills && typeof resumeSkills === 'object') {
    ['technicalSkills', 'toolsAndTechnologies', 'softSkills'].forEach((cat) => {
      const list = Array.isArray(resumeSkills[cat]) ? resumeSkills[cat] : [];
      list.forEach((item) => register(item?.name));
    });
  }

  return Array.from(map.values());
}
