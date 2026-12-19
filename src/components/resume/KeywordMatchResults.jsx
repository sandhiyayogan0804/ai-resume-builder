import { useState } from 'react';
import { Check, Plus, Sparkles, Edit3, Info } from 'lucide-react';

/**
 * Displays recognized unique keywords from the job description,
 * matched vs unmatched breakdown, and confirmation-gated skill addition.
 */
export default function KeywordMatchResults({
  analysis,
  onConfirmAddSkill,
  onEditSkills,
  onOpenAiSuggestions,
}) {
  const [confirmingSkill, setConfirmingSkill] = useState('');
  const [skillFeedback, setSkillFeedback] = useState(null);

  if (!analysis) return null;

  const recognized = analysis.recognizedKeywords || [];
  const matched = analysis.matchedKeywords || [];
  const missing = analysis.missingKeywords || [];

  const handleConfirmSkill = async (skillName) => {
    setSkillFeedback(null);
    const res = await onConfirmAddSkill(skillName);
    setConfirmingSkill('');
    if (res?.ok) {
      setSkillFeedback({
        type: 'success',
        text: `Added "${skillName}" to your Skills section (Proficiency: Not Specified). Click Reanalyze Resume to update your score.`,
      });
    } else {
      setSkillFeedback({
        type: 'error',
        text: res?.error || `Could not add "${skillName}" to Skills.`,
      });
    }
  };

  return (
    <section
      aria-labelledby="kw-results-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#C9A86A]/60">
        <div>
          <h2
            id="kw-results-heading"
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
          >
            Job Description Keyword Analysis
          </h2>
          <p className="text-xs text-[#6B5B45] mt-0.5">
            Matches unique recognized terms from the predefined skill dictionary against visible, non-skipped sections only.
          </p>
        </div>

        {recognized.length > 0 && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-sm bg-[#E8D5A8] border border-[#C9A86A] text-[#1A1A1A]">
            {matched.length} / {recognized.length} matched (
            {analysis.keywordMatchPercentage}%)
          </span>
        )}
      </div>

      {!analysis.hasJobDescription ? (
        <div className="p-3.5 rounded-sm bg-[#E8D5A8]/45 border border-[#C9A86A]/70 text-xs text-[#6B5B45]">
          No job description was entered for this analysis. Paste a job description above and run analysis to inspect matched and missing keywords.
        </div>
      ) : recognized.length === 0 ? (
        <div className="p-3.5 rounded-sm bg-[#E8D5A8]/45 border border-[#C9A86A]/70 text-xs text-[#1A1A1A] space-y-1">
          <p className="font-semibold">No supported keywords recognized.</p>
          <p className="text-[#6B5B45]">
            Keyword matching is excluded from the overall score denominator. Note: the predefined dictionary does not cover every specialized occupation or employer-specific phrase.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {skillFeedback && (
            <div
              role={skillFeedback.type === 'error' ? 'alert' : 'status'}
              className={`p-3 rounded-sm border text-xs ${
                skillFeedback.type === 'error'
                  ? 'bg-[#8B0000]/10 border-[#8B0000] text-[#8B0000]'
                  : 'bg-[#E8D5A8]/70 border-[#C9A86A] text-[#1A1A1A]'
              }`}
            >
              {skillFeedback.text}
            </div>
          )}

          {/* Matched Keywords */}
          <div>
            <p className="text-xs font-semibold text-[#1A1A1A] mb-2">
              Matched Keywords ({matched.length})
            </p>
            {matched.length === 0 ? (
              <p className="text-xs text-[#6B5B45]">
                None of the recognized keywords were found in your visible resume content yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {matched.map((kw) => (
                  <span
                    key={kw}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]"
                  >
                    <Check className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                    <span>{kw} (Matched)</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Missing Recognized Keywords */}
          <div>
            <p className="text-xs font-semibold text-[#8B0000] mb-2">
              Recognized Keywords Not Found in Visible Content ({missing.length})
            </p>
            {missing.length === 0 ? (
              <p className="text-xs text-[#6B5B45]">
                All recognized keywords from the pasted job description appear in your visible resume sections.
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {missing.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() =>
                        setConfirmingSkill((prev) => (prev === kw ? '' : kw))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] border border-[#C9A86A] text-[#1A1A1A] cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                      <span>{kw} (Missing &mdash; Review)</span>
                    </button>
                  ))}
                </div>

                {confirmingSkill && (
                  <div className="p-3 rounded-sm bg-[#E8D5A8]/65 border border-[#8B0000]/60 text-xs space-y-2">
                    <p className="font-semibold text-[#1A1A1A]">
                      Confirm before adding &ldquo;{confirmingSkill}&rdquo; to your Skills section:
                    </p>
                    <p className="text-[#6B5B45]">
                      Only add skills that you genuinely possess. Avoid adding unfamiliar terms solely for keyword matching.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirmSkill(confirmingSkill)}
                        className="px-3 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold cursor-pointer"
                      >
                        Confirm: I Have This Skill
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingSkill('')}
                        className="px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Review Actions */}
          <div className="pt-2 border-t border-[#C9A86A]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#6B5B45] inline-flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              Dictionary matching is heuristic and does not replace semantic employer review.
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onEditSkills}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] font-semibold text-[#1A1A1A] cursor-pointer"
              >
                <Edit3 className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                <span>Edit Skills</span>
              </button>
              <button
                type="button"
                onClick={onOpenAiSuggestions}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] font-semibold text-[#1A1A1A] cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                <span>Open AI Suggestions</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
