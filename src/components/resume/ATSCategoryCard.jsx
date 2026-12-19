import { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';

/**
 * Reusable expandable score breakdown card for a single ATS analysis category.
 */
export default function ATSCategoryCard({ category }) {
  const [expanded, setExpanded] = useState(false);

  const isNA =
    category.status === 'Not Applicable' || category.status === 'Not Analyzed';
  const pct =
    !isNA && typeof category.percentage === 'number'
      ? Math.min(100, Math.max(0, category.percentage))
      : 0;

  return (
    <article className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 shadow-sm flex flex-col justify-between gap-3">
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[#1A1A1A]">
              {category.label}
            </h3>
            <p className="text-xs text-[#6B5B45] mt-0.5">
              {isNA ? (
                <span className="font-semibold text-[#6B5B45]">
                  {category.status} (Excluded from applicable max)
                </span>
              ) : (
                <span>
                  <strong className="text-[#8B0000]">
                    {category.earnedPoints}
                  </strong>{' '}
                  / {category.applicableMaxPoints} applicable pts ({pct}%)
                </span>
              )}
            </p>
          </div>

          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-sm border shrink-0 ${
              isNA
                ? 'bg-[#E8D5A8]/60 border-[#C9A86A] text-[#6B5B45]'
                : pct >= 80
                  ? 'bg-[#8B0000] border-[#C9A86A] text-[#FFF8E7]'
                  : 'bg-[#E8D5A8] border-[#C9A86A] text-[#1A1A1A]'
            }`}
          >
            {isNA ? category.status : `${pct}%`}
          </span>
        </div>

        {/* Accessible visual bar */}
        {!isNA && (
          <div
            className="w-full h-2 bg-[#E8D5A8]/70 rounded-sm overflow-hidden border border-[#C9A86A]/50"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${category.label}: ${pct}%`}
          >
            <div
              className="h-full bg-[#8B0000] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        <p className="text-xs text-[#6B5B45] leading-relaxed">
          {category.calculationSummary}
        </p>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B0000] hover:underline cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Calculation Details</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                View Checks ({category.passedChecks.length} passed,{' '}
                {category.failedChecks.length} failed,{' '}
                {category.nonApplicableChecks.length} N/A)
              </span>
            </>
          )}
        </button>

        {expanded && (
          <div className="mt-3 pt-3 border-t border-[#C9A86A]/60 space-y-2 text-xs">
            {category.passedChecks.map((item, idx) => (
              <p key={`p-${idx}`} className="flex items-start gap-1.5 text-[#1A1A1A]">
                <CheckCircle2
                  className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </p>
            ))}
            {category.failedChecks.map((item, idx) => (
              <p key={`f-${idx}`} className="flex items-start gap-1.5 text-[#8B0000]">
                <XCircle
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </p>
            ))}
            {category.nonApplicableChecks.map((item, idx) => (
              <p key={`na-${idx}`} className="flex items-start gap-1.5 text-[#6B5B45]">
                <MinusCircle
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
