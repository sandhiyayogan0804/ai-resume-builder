import { AlertTriangle, Edit3, Sparkles } from 'lucide-react';

const PRIORITY_STYLE = {
  'High Priority': 'bg-[#8B0000] text-[#FFF8E7] border-[#C9A86A]',
  'Medium Priority': 'bg-[#E8D5A8] text-[#1A1A1A] border-[#C9A86A]',
  'Low Priority': 'bg-[#FFF8E7] text-[#6B5B45] border-[#C9A86A]',
};

/**
 * Displays actionable suggestions strictly from failed checks with priority levels,
 * calculable recoverable points under current scoring rules, and Edit Section links.
 */
export default function ImprovementSuggestions({
  recommendations = [],
  onEditSection,
  onOpenAiSuggestions,
}) {
  return (
    <section
      aria-labelledby="ats-suggestions-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="ats-suggestions-heading"
          className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
        >
          Improvement Suggestions ({recommendations.length})
        </h2>
        <span className="text-[11px] text-[#6B5B45]">
          Based strictly on detected rule issues
        </span>
      </div>

      {recommendations.length === 0 ? (
        <p className="text-xs text-[#6B5B45]">
          No improvement issues were detected under the current predefined readiness checks.
        </p>
      ) : (
        <div className="space-y-3">
          {recommendations.map((rec) => (
            <article
              key={rec.id}
              className="p-3.5 rounded-sm bg-[#E8D5A8]/40 border border-[#C9A86A] space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertTriangle
                    className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1A1A]">
                      {rec.title}
                    </h3>
                    <p className="text-[11px] text-[#6B5B45]">
                      Section: <strong className="text-[#1A1A1A]">{rec.sectionLabel}</strong>
                      {typeof rec.recoverablePoints === 'number' &&
                      rec.recoverablePoints > 0 ? (
                        <span>
                          {' '}
                          &bull; Up to{' '}
                          <strong className="text-[#8B0000]">
                            +{rec.recoverablePoints} category pts
                          </strong>{' '}
                          under current rules
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm border shrink-0 ${
                    PRIORITY_STYLE[rec.priority] || PRIORITY_STYLE['Medium Priority']
                  }`}
                >
                  {rec.priority}
                </span>
              </div>

              <p className="text-xs text-[#1A1A1A]">{rec.explanation}</p>
              <p className="text-xs text-[#6B5B45]">
                <strong className="text-[#1A1A1A]">Suggested Action:</strong>{' '}
                {rec.suggestedAction}
              </p>

              <div className="pt-1 flex flex-wrap gap-2">
                {rec.sectionId && (
                  <button
                    type="button"
                    onClick={() => onEditSection(rec.sectionId)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 text-[#C9A86A]" aria-hidden="true" />
                    <span>Edit Section</span>
                  </button>
                )}
                {rec.suggestionTriggerSection === 'aiSuggestions' && (
                  <button
                    type="button"
                    onClick={onOpenAiSuggestions}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-[#1A1A1A] text-xs font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                    <span>Open AI Suggestions</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
