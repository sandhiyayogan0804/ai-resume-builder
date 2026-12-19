import { CheckCircle2 } from 'lucide-react';

/**
 * Displays Resume Strengths strictly derived from actually passed ATS checks.
 */
export default function ResumeStrengths({ passedChecks = [] }) {
  return (
    <section
      aria-labelledby="ats-strengths-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-3"
    >
      <h2
        id="ats-strengths-heading"
        className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
      >
        Resume Strengths ({passedChecks.length})
      </h2>

      {passedChecks.length === 0 ? (
        <p className="text-xs text-[#6B5B45]">
          No checks passed yet. Complete required fields or content sections to see verified strengths.
        </p>
      ) : (
        <ul className="space-y-2 list-none m-0 p-0">
          {passedChecks.map((item, idx) => (
            <li
              key={`${item.category}-${idx}`}
              className="flex items-start gap-2 text-xs bg-[#E8D5A8]/35 border border-[#C9A86A]/70 rounded-sm p-2.5"
            >
              <CheckCircle2
                className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-semibold text-[#6B5B45]">
                  {item.category}:{' '}
                </span>
                <span className="text-[#1A1A1A]">{item.text}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
