import { CheckCircle2 } from 'lucide-react';
import { calculatePersonalInfoProgress } from '../../utils/validation';

/**
 * Displays section-level completion for Personal Information based strictly
 * on valid required fields (Full Name, Email Address, Phone Number).
 * Optional fields never reduce the completion percentage.
 */
export default function SectionProgress({ values }) {
  const { completedCount, totalRequired, percentage, isCompleted } =
    calculatePersonalInfoProgress(values);

  return (
    <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
            Personal Information Progress
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B0000] bg-[#FFF8E7] border border-[#C9A86A] px-2 py-0.5 rounded-sm">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Personal Information Completed
            </span>
          )}
        </div>

        <span className="text-xs font-semibold text-[#1A1A1A]">
          {percentage}% ({completedCount}/{totalRequired} required)
        </span>
      </div>

      <div
        className="w-full h-2 rounded-sm bg-[#FFF8E7] border border-[#C9A86A]/70 overflow-hidden"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Personal Information completion"
      >
        <div
          className="h-full bg-[#8B0000] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-[#6B5B45]">
        Calculated from required fields (Full Name, Valid Email, Valid Phone).
        Overall resume status remains <span className="font-semibold text-[#1A1A1A]">Draft</span> until remaining modules are completed.
      </p>
    </div>
  );
}
