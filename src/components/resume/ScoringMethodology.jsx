import { useState } from 'react';
import { ChevronDown, ChevronUp, Calculator } from 'lucide-react';
import {
  ATS_CATEGORY_CONFIG,
  ATS_SCORE_RANGES,
  ATS_BULLET_MAX_WORDS,
  ATS_SCORING_VERSION,
} from '../../data/atsScoringRules';

/**
 * Expandable "How This Score Is Calculated" section documenting transparent weights,
 * denominator adjustment for non-applicable checks, and application-defined ranges.
 */
export default function ScoringMethodology() {
  const [open, setOpen] = useState(false);

  return (
    <section className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left bg-[#E8D5A8]/45 hover:bg-[#E8D5A8]/75 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
          <Calculator className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
          <span>How This Score Is Calculated (Rules v{ATS_SCORING_VERSION})</span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="p-4 sm:p-5 border-t border-[#C9A86A] space-y-4 text-xs text-[#1A1A1A] leading-relaxed">
          <p className="text-[#6B5B45]">
            Scores are computed deterministically inside your browser using predefined demonstration rules. Formula:{' '}
            <strong className="text-[#1A1A1A]">
              Overall Score = Round((Total Earned Points / Total Applicable Points) &times; 100)
            </strong>
            . If a category is Not Applicable or Not Analyzed (for example, skipped optional sections or no recognized job description keywords), its points are excluded from the denominator rather than penalized.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-[#C9A86A]">
              <thead>
                <tr className="bg-[#E8D5A8]/65">
                  <th className="p-2 border border-[#C9A86A] font-semibold">Category</th>
                  <th className="p-2 border border-[#C9A86A] font-semibold text-right">Max Points</th>
                  <th className="p-2 border border-[#C9A86A] font-semibold">Rule Basis</th>
                </tr>
              </thead>
              <tbody>
                {ATS_CATEGORY_CONFIG.map((cat) => (
                  <tr key={cat.key}>
                    <td className="p-2 border border-[#C9A86A] font-medium">{cat.label}</td>
                    <td className="p-2 border border-[#C9A86A] text-right font-semibold">{cat.maxPoints}</td>
                    <td className="p-2 border border-[#C9A86A] text-[#6B5B45]">{cat.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ATS_SCORE_RANGES.map((band) => (
              <div
                key={band.label}
                className="p-2.5 rounded-sm bg-[#E8D5A8]/35 border border-[#C9A86A]/70"
              >
                <p className="font-semibold text-[#1A1A1A]">
                  {band.min}&ndash;{band.max}: {band.label}
                </p>
                <p className="text-[11px] text-[#6B5B45] mt-0.5">{band.summary}</p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#6B5B45]">
            Note: Bullet-point length guidelines flag bullets over {ATS_BULLET_MAX_WORDS} words for scannability. These thresholds and readiness bands are application-defined demonstration rules, not official ATS acceptance thresholds.
          </p>
        </div>
      )}
    </section>
  );
}
