import { AlertCircle, AlertTriangle, CheckCircle2, Edit3, Gauge } from 'lucide-react';
import { ATS_ESTIMATE_DISCLAIMER } from '../../data/atsScoringRules';

/**
 * Displays actual pre-export validation status (blocking empty check vs
 * draft warnings) and current/outdated ATS Score summary without gating export.
 */
export default function PDFValidationSummary({
  validationResult,
  atsAnalysis,
  isAtsOutdated,
  onEditSection,
  onReviewAts,
}) {
  const hasScore = typeof atsAnalysis?.overallScore === 'number';

  return (
    <section aria-labelledby="pdf-val-heading" className="space-y-3">
      <h2
        id="pdf-val-heading"
        className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
      >
        Resume Readiness &amp; Validation Summary
      </h2>

      {!validationResult.canExport ? (
        <div
          role="alert"
          className="p-4 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] space-y-2.5"
        >
          <div className="flex items-start gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationResult.blockingError}</span>
          </div>
          <button
            type="button"
            onClick={() => onEditSection('personal')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] font-semibold cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span>Add Resume Information</span>
          </button>
        </div>
      ) : validationResult.hasIncompleteWarnings ? (
        <div className="p-4 rounded-sm border border-[#8B0000]/50 bg-[#E8D5A8]/55 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-[#8B0000] font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Your resume has {validationResult.warnings.length} validation notice(s). You can still download this draft or edit flagged fields first.
            </span>
          </div>
          <ul className="space-y-1.5 list-none m-0 p-0 text-xs">
            {validationResult.warnings.map((w) => (
              <li
                key={w.id}
                className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF8E7] border border-[#C9A86A] rounded-sm px-3 py-2"
              >
                <span className="text-[#1A1A1A]">{w.message}</span>
                {w.sectionId && (
                  <button
                    type="button"
                    onClick={() => onEditSection(w.sectionId)}
                    className="inline-flex items-center gap-1 text-[#8B0000] font-semibold hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" aria-hidden="true" />
                    <span>Edit {w.sectionLabel}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="p-3.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/45 flex items-center gap-2.5 text-xs text-[#1A1A1A]">
          <CheckCircle2 className="w-4 h-4 text-[#8B0000] shrink-0" aria-hidden="true" />
          <span>
            Required Personal Information and all included sections pass validation checks.
          </span>
        </div>
      )}

      {/* Optional ATS Score Indicator (never placed inside exported PDF) */}
      <div className="p-3.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2 min-w-0">
          <Gauge className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold text-[#1A1A1A]">
              ATS Score Status:{' '}
              <span className="text-[#8B0000]">
                {!hasScore
                  ? 'Not Analyzed'
                  : isAtsOutdated
                    ? 'Reanalysis Required'
                    : `${atsAnalysis.overallScore} / 100 (${atsAnalysis.readinessBand?.label || 'Estimated'})`}
              </span>
            </p>
            <p className="text-[11px] text-[#6B5B45] mt-0.5">
              {ATS_ESTIMATE_DISCLAIMER}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReviewAts}
          className="px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] font-semibold text-[#1A1A1A] transition-colors cursor-pointer shrink-0"
        >
          Review ATS Analysis
        </button>
      </div>
    </section>
  );
}
