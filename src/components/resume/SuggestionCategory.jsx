import {
  FileText,
  Target,
  Briefcase,
  FolderGit2,
  Wrench,
  SpellCheck,
  Zap,
  Search,
} from 'lucide-react';

export const SUGGESTION_CATEGORIES = [
  {
    id: 'professionalSummary',
    label: 'Professional Summary',
    description:
      'Build concise rule-based summary drafts from your entered profile, skills, and background.',
    icon: FileText,
  },
  {
    id: 'careerObjective',
    label: 'Career Objective',
    description:
      'Create goal-focused career objective statements for students, freshers, or career transitions.',
    icon: Target,
  },
  {
    id: 'workExperience',
    label: 'Work Experience Improvement',
    description:
      'Refine spacing, capitalization, and action-oriented phrasing in your experience bullets.',
    icon: Briefcase,
  },
  {
    id: 'projectDescription',
    label: 'Project Description Improvement',
    description:
      'Improve clarity and bullet formatting for your academic or personal projects.',
    icon: FolderGit2,
  },
  {
    id: 'skillsRecommendations',
    label: 'Skills Recommendations',
    description:
      'Compare your saved skills against predefined role-based skill reference lists.',
    icon: Wrench,
  },
  {
    id: 'grammarAndFormatting',
    label: 'Resume Grammar & Formatting',
    description:
      'Check for repeated spaces, duplicate words, bullet prefixes, and punctuation consistency.',
    icon: SpellCheck,
  },
  {
    id: 'actionVerbs',
    label: 'Action Verb Suggestions',
    description:
      'Browse categorized action verbs to copy and strengthen your resume statements.',
    icon: Zap,
  },
  {
    id: 'jobKeywords',
    label: 'Job Description Keyword Suggestions',
    description:
      'Basic keyword comparison between a pasted job description and your current skills.',
    icon: Search,
  },
];

/**
 * Accessible category selector grid displaying all 8 suggestion categories
 * with Lucide icons, descriptions, and optional availability warnings.
 */
export default function SuggestionCategory({
  activeCategory,
  availabilityMap,
  onSelectCategory,
}) {
  return (
    <div
      role="tablist"
      aria-label="Suggestion Categories"
      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
    >
      {SUGGESTION_CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isSelected = activeCategory === cat.id;
        const availabilityNote = availabilityMap?.[cat.id] || '';

        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectCategory(cat.id)}
            className={`text-left p-3.5 rounded-sm border transition-all cursor-pointer flex items-start gap-3 ${
              isSelected
                ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A] shadow-sm'
                : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/55'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-sm flex items-center justify-center shrink-0 mt-0.5 border ${
                isSelected
                  ? 'bg-[#680000] border-[#C9A86A] text-[#C9A86A]'
                  : 'bg-[#E8D5A8]/65 border-[#C9A86A] text-[#8B0000]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs sm:text-sm font-semibold">
                  {cat.label}
                </span>
                {availabilityNote && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-sm border ${
                      isSelected
                        ? 'border-[#C9A86A]/70 text-[#E8D5A8]'
                        : 'border-[#C9A86A] bg-[#E8D5A8]/60 text-[#6B5B45]'
                    }`}
                  >
                    {availabilityNote}
                  </span>
                )}
              </span>
              <span
                className={`block text-[11px] mt-1 leading-snug ${
                  isSelected ? 'text-[#FFF8E7]/85' : 'text-[#6B5B45]'
                }`}
              >
                {cat.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
