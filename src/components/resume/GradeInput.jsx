import { AlertCircle } from 'lucide-react';
import { GRADE_TYPE_OPTIONS } from '../../utils/validation';

/**
 * Grade & Academic Score input component supporting Percentage, CGPA, GPA,
 * Letter Grade, and Not Applicable without automatic score conversion.
 */
export default function GradeInput({
  entryId,
  gradeType,
  gradeValue,
  gradeScale,
  errors,
  onChange,
}) {
  const showScale = gradeType === 'CGPA' || gradeType === 'GPA';
  const showValue = gradeType !== 'Not Applicable';

  const inputBase =
    'w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none transition-colors';

  const getFieldClass = (hasErr) =>
    `${inputBase} ${
      hasErr
        ? 'border-[#8B0000] focus:border-[#8B0000]'
        : 'border-[#C9A86A] focus:border-[#8B0000]'
    }`;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor={`edu-gradeType-${entryId}`}
            className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
          >
            Grade Type
          </label>
          <select
            id={`edu-gradeType-${entryId}`}
            value={gradeType || 'Not Applicable'}
            onChange={(e) => {
              const nextType = e.target.value;
              onChange({
                gradeType: nextType,
                gradeValue: nextType === 'Not Applicable' ? '' : gradeValue,
                gradeScale:
                  nextType === 'CGPA' || nextType === 'GPA'
                    ? gradeScale || (nextType === 'CGPA' ? '10' : '4.0')
                    : '',
              });
            }}
            className={getFieldClass(false)}
          >
            {GRADE_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {showValue && (
          <div>
            <label
              htmlFor={`edu-gradeValue-${entryId}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              {gradeType === 'Letter Grade' ? 'Letter Grade' : `${gradeType} Value`}
            </label>
            <input
              id={`edu-gradeValue-${entryId}`}
              type={gradeType === 'Letter Grade' ? 'text' : 'number'}
              step={gradeType === 'Letter Grade' ? undefined : 'any'}
              value={gradeValue}
              onChange={(e) => onChange({ gradeValue: e.target.value })}
              placeholder={
                gradeType === 'Percentage'
                  ? 'e.g., 88.5'
                  : gradeType === 'CGPA'
                    ? 'e.g., 8.6'
                    : gradeType === 'GPA'
                      ? 'e.g., 3.8'
                      : 'e.g., A+ or Distinction'
              }
              aria-invalid={Boolean(errors?.gradeValue)}
              aria-describedby={
                errors?.gradeValue ? `edu-gradeValue-err-${entryId}` : undefined
              }
              className={getFieldClass(Boolean(errors?.gradeValue))}
            />
            {errors?.gradeValue && (
              <p
                id={`edu-gradeValue-err-${entryId}`}
                role="alert"
                className="mt-1 text-xs font-medium text-[#8B0000] flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.gradeValue}</span>
              </p>
            )}
          </div>
        )}

        {showScale && (
          <div>
            <label
              htmlFor={`edu-gradeScale-${entryId}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Grading Scale
            </label>
            <input
              id={`edu-gradeScale-${entryId}`}
              type="number"
              step="any"
              value={gradeScale}
              onChange={(e) => onChange({ gradeScale: e.target.value })}
              placeholder={gradeType === 'CGPA' ? 'e.g., 10' : 'e.g., 4.0'}
              aria-invalid={Boolean(errors?.gradeScale)}
              aria-describedby={
                errors?.gradeScale ? `edu-gradeScale-err-${entryId}` : undefined
              }
              className={getFieldClass(Boolean(errors?.gradeScale))}
            />
            {errors?.gradeScale && (
              <p
                id={`edu-gradeScale-err-${entryId}`}
                role="alert"
                className="mt-1 text-xs font-medium text-[#8B0000] flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.gradeScale}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {gradeType !== 'Not Applicable' && (
        <p className="text-xs text-[#6B5B45]">
          Scores are displayed exactly as entered in your institution&apos;s
          grading system without automatic conversion.
        </p>
      )}
    </div>
  );
}
