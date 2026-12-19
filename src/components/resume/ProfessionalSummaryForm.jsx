import { Sparkles, Trash2 } from 'lucide-react';
import { INTRODUCTION_TYPE_OPTIONS } from '../../data/summaryTemplates';

/**
 * Professional Summary editor supporting manual writing, removal,
 * section type selection (preserving manual text across switches), and
 * triggering rule-based summary suggestions.
 */
export default function ProfessionalSummaryForm({
  selectedIntroductionType,
  professionalSummary,
  onChangeIntroductionType,
  onChangeSummary,
  onGenerateSuggestions,
  isGenerating,
  standalone = false,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const charCount = (professionalSummary || '').trim().length;

  return (
    <div
      className={
        standalone
          ? 'bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-5'
          : 'bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4'
      }
    >
      {standalone && (
        <div className="pb-4 border-b border-[#C9A86A]">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
            Introduction Section
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
            Professional Summary &amp; Objective
          </h1>
          <p className="text-sm text-[#6B5B45]">
            Write a concise summary manually or generate rule-based drafts from
            your saved resume details in AI Suggestions.
          </p>
        </div>
      )}

      {/* Active Introduction Section Type Selector */}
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
        <p className="text-[11px] text-[#6B5B45] mt-1.5">
          Only the selected introduction type is shown on your resume. Manually
          written text in both fields is preserved when switching.
        </p>
      </div>

      {/* Professional Summary Textarea */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="professional-summary-textarea"
            className="text-sm font-medium text-[#1A1A1A]"
          >
            Professional Summary
          </label>
          <span className="text-xs text-[#6B5B45]">{charCount} characters</span>
        </div>
        <textarea
          id="professional-summary-textarea"
          rows={4}
          value={professionalSummary}
          onChange={(e) => onChangeSummary(e.target.value)}
          placeholder="Write a concise 2–4 sentence professional summary based on your actual qualifications, skills, and experience..."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onGenerateSuggestions && (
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
                : 'Generate Summary Suggestions'}
            </span>
          </button>
        )}

        {professionalSummary && (
          <button
            type="button"
            onClick={() => onChangeSummary('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#8B0000]/40 bg-[#FFF8E7] hover:bg-[#8B0000] text-xs font-semibold text-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove Summary</span>
          </button>
        )}
      </div>

      {standalone && (
        <div className="pt-5 border-t-2 border-[#C9A86A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onPrevious}
              className="px-4 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] cursor-pointer"
            >
              Previous (Personal Info)
            </button>
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-4 py-2 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveDraft}
              className="px-4 py-2 rounded-sm border-2 border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-semibold text-[#1A1A1A] cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={onSaveAndContinue}
              className="px-5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
            >
              Save &amp; Open AI Suggestions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
