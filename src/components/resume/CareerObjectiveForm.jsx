import { Sparkles, Trash2 } from 'lucide-react';
import { INTRODUCTION_TYPE_OPTIONS } from '../../data/summaryTemplates';

/**
 * Career Objective editor for students, freshers, and career-transition users,
 * featuring an optional Career Goal input and section type selector.
 */
export default function CareerObjectiveForm({
  selectedIntroductionType,
  careerObjective,
  careerGoal,
  onChangeIntroductionType,
  onChangeObjective,
  onChangeCareerGoal,
  onGenerateSuggestions,
  isGenerating,
}) {
  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#6B5B45] mb-2">
          Section Displayed in Resume Preview
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {INTRODUCTION_TYPE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChangeIntroductionType(opt)}
              className={`py-2 px-3 rounded-sm text-xs font-semibold border transition-colors cursor-pointer ${
                selectedIntroductionType === opt
                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]'
                  : 'bg-[#E8D5A8]/40 text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="career-goal-input"
          className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
        >
          Career Goal{' '}
          <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
        </label>
        <input
          id="career-goal-input"
          type="text"
          value={careerGoal}
          onChange={(e) => onChangeCareerGoal(e.target.value)}
          placeholder="e.g., Building accessible web interfaces in a collaborative product team"
          className="w-full px-3.5 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="career-objective-textarea"
            className="text-sm font-medium text-[#1A1A1A]"
          >
            Career Objective
          </label>
          <span className="text-xs text-[#6B5B45]">
            {(careerObjective || '').trim().length} characters
          </span>
        </div>
        <textarea
          id="career-objective-textarea"
          rows={4}
          value={careerObjective}
          onChange={(e) => onChangeObjective(e.target.value)}
          placeholder="Write your career objective clearly stating the role you seek and the actual qualifications or skills you bring..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerateSuggestions}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs sm:text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>
            {isGenerating
              ? 'Generating Suggestions...'
              : 'Generate Objective Suggestions'}
          </span>
        </button>

        {careerObjective && (
          <button
            type="button"
            onClick={() => onChangeObjective('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#8B0000]/40 bg-[#FFF8E7] hover:bg-[#8B0000] text-xs font-semibold text-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove Objective</span>
          </button>
        )}
      </div>
    </div>
  );
}
