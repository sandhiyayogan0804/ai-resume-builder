import {
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Trash2,
  Edit3,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { QUALIFICATION_OPTIONS, validateEducationEntry } from '../../utils/validation';
import GradeInput from './GradeInput';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-xs font-medium text-[#8B0000] flex items-center gap-1"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function formatDurationSummary(entry) {
  const start = (entry.startYear || '').trim();
  if (entry.currentlyStudying) {
    const exp = (entry.expectedGraduationYear || '').trim();
    const endLabel = exp ? `Expected ${exp}` : 'Present';
    return start ? `${start} – ${endLabel}` : endLabel;
  }
  const end = (entry.endYear || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end || 'Duration not set';
}

function formatGradeSummary(entry) {
  const type = entry.gradeType || 'Not Applicable';
  const val = (entry.gradeValue || '').trim();
  const scale = (entry.gradeScale || '').trim();
  if (type === 'Not Applicable' || !val) return '';
  if (type === 'Percentage') return `${val}%`;
  if (type === 'CGPA' || type === 'GPA') {
    return scale ? `${type}: ${val} / ${scale}` : `${type}: ${val}`;
  }
  return `Grade: ${val}`;
}

/**
 * Single collapsible Education entry card supporting editing, validation feedback,
 * reordering (Move Up / Move Down), and deletion confirmation trigger.
 */
export default function EducationEntry({
  entry,
  index,
  totalCount,
  expanded,
  errors,
  onToggleExpand,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onRequestDelete,
}) {
  const currentValidation = validateEducationEntry(entry);
  const resolvedQualification =
    entry.qualification === 'Other'
      ? (entry.customQualification || '').trim() || 'Other Qualification'
      : (entry.qualification || '').trim() || 'Qualification not selected';

  const institutionLabel =
    (entry.institutionName || '').trim() || `Education Entry ${index + 1}`;
  const durationLabel = formatDurationSummary(entry);
  const gradeLabel = formatGradeSummary(entry);

  const inputBase =
    'w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none transition-colors';

  const getInputClass = (fieldName) =>
    `${inputBase} ${
      errors?.[fieldName]
        ? 'border-[#8B0000] focus:border-[#8B0000]'
        : 'border-[#C9A86A] focus:border-[#8B0000]'
    }`;

  return (
    <article className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-sm overflow-hidden">
      {/* Summary Header */}
      <div className="bg-[#E8D5A8]/55 px-4 sm:px-5 py-3.5 border-b border-[#C9A86A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          className="flex-1 text-left min-w-0 flex items-start gap-2.5 cursor-pointer group"
        >
          <span className="mt-0.5 text-[#8B0000] shrink-0">
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-bold text-[#1A1A1A] break-words group-hover:text-[#8B0000] transition-colors">
                {institutionLabel}
              </h3>
              {currentValidation.isValid ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Valid
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
                  Draft
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B5B45] mt-0.5 break-words">
              <span>{resolvedQualification}</span>
              {entry.fieldOfStudy?.trim() && (
                <span> &bull; {entry.fieldOfStudy.trim()}</span>
              )}
              <span> &bull; {durationLabel}</span>
              {gradeLabel && <span> &bull; {gradeLabel}</span>}
            </p>
          </div>
        </button>

        {/* Card Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${institutionLabel} up`}
            title="Move Up"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalCount - 1}
            aria-label={`Move ${institutionLabel} down`}
            title="Move Down"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? `Collapse ${institutionLabel}` : `Edit ${institutionLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>{expanded ? 'Collapse' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Delete ${institutionLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Expanded Editable Fields */}
      {expanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Required Institution & Qualification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor={`edu-institution-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Institution or School Name{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`edu-institution-${entry.id}`}
                type="text"
                required
                value={entry.institutionName}
                onChange={(e) => onUpdate({ institutionName: e.target.value })}
                placeholder="e.g., National Institute of Technology"
                aria-invalid={Boolean(errors?.institutionName)}
                aria-describedby={
                  errors?.institutionName
                    ? `edu-institution-err-${entry.id}`
                    : undefined
                }
                className={getInputClass('institutionName')}
              />
              <FieldError
                id={`edu-institution-err-${entry.id}`}
                message={errors?.institutionName}
              />
            </div>

            <div>
              <label
                htmlFor={`edu-qualification-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Degree or Qualification{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <select
                id={`edu-qualification-${entry.id}`}
                required
                value={entry.qualification}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate({
                    qualification: val,
                    customQualification:
                      val === 'Other' ? entry.customQualification : '',
                  });
                }}
                aria-invalid={Boolean(errors?.qualification)}
                aria-describedby={
                  errors?.qualification
                    ? `edu-qualification-err-${entry.id}`
                    : undefined
                }
                className={getInputClass('qualification')}
              >
                <option value="">Select qualification</option>
                {QUALIFICATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <FieldError
                id={`edu-qualification-err-${entry.id}`}
                message={errors?.qualification}
              />
            </div>

            <div>
              <label
                htmlFor={`edu-fieldOfStudy-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Field of Study or Specialization{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`edu-fieldOfStudy-${entry.id}`}
                type="text"
                value={entry.fieldOfStudy}
                onChange={(e) => onUpdate({ fieldOfStudy: e.target.value })}
                placeholder="e.g., Computer Science & Engineering"
                className={getInputClass('fieldOfStudy')}
              />
            </div>

            {entry.qualification === 'Other' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor={`edu-customQual-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Custom Qualification Name{' '}
                  <span className="text-[#8B0000]" aria-hidden="true">*</span>
                </label>
                <input
                  id={`edu-customQual-${entry.id}`}
                  type="text"
                  required
                  value={entry.customQualification}
                  onChange={(e) =>
                    onUpdate({ customQualification: e.target.value })
                  }
                  placeholder="e.g., Post Graduate Certificate in Data Science"
                  aria-invalid={Boolean(errors?.customQualification)}
                  aria-describedby={
                    errors?.customQualification
                      ? `edu-customQual-err-${entry.id}`
                      : undefined
                  }
                  className={getInputClass('customQualification')}
                />
                <FieldError
                  id={`edu-customQual-err-${entry.id}`}
                  message={errors?.customQualification}
                />
              </div>
            )}
          </div>

          {/* Optional Board & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`edu-board-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                University or Education Board{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`edu-board-${entry.id}`}
                type="text"
                value={entry.universityOrBoard}
                onChange={(e) => onUpdate({ universityOrBoard: e.target.value })}
                placeholder="e.g., CBSE / Anna University"
                className={getInputClass('universityOrBoard')}
              />
            </div>

            <div>
              <label
                htmlFor={`edu-location-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Institution Location{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`edu-location-${entry.id}`}
                type="text"
                value={entry.location}
                onChange={(e) => onUpdate({ location: e.target.value })}
                placeholder="e.g., Chennai, India"
                className={getInputClass('location')}
              />
            </div>
          </div>

          {/* Academic Years & Currently Studying */}
          <div className="pt-3 border-t border-[#C9A86A]/50 space-y-3">
            <div className="flex items-center gap-2.5">
              <input
                id={`edu-current-${entry.id}`}
                type="checkbox"
                checked={Boolean(entry.currentlyStudying)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdate({
                    currentlyStudying: checked,
                    endYear: checked ? '' : entry.endYear,
                    expectedGraduationYear: checked
                      ? entry.expectedGraduationYear
                      : '',
                  });
                }}
                className="w-4 h-4 accent-[#8B0000] cursor-pointer"
              />
              <label
                htmlFor={`edu-current-${entry.id}`}
                className="text-sm font-medium text-[#1A1A1A] cursor-pointer"
              >
                Currently Studying here
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor={`edu-startYear-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Start Year{' '}
                  <span className="text-[#8B0000]" aria-hidden="true">*</span>
                </label>
                <input
                  id={`edu-startYear-${entry.id}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={entry.startYear}
                  onChange={(e) => onUpdate({ startYear: e.target.value })}
                  placeholder="e.g., 2021"
                  aria-invalid={Boolean(errors?.startYear)}
                  aria-describedby={
                    errors?.startYear ? `edu-startYear-err-${entry.id}` : undefined
                  }
                  className={getInputClass('startYear')}
                />
                <FieldError
                  id={`edu-startYear-err-${entry.id}`}
                  message={errors?.startYear}
                />
              </div>

              {!entry.currentlyStudying ? (
                <div>
                  <label
                    htmlFor={`edu-endYear-${entry.id}`}
                    className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                  >
                    End Year{' '}
                    <span className="text-[#8B0000]" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`edu-endYear-${entry.id}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={entry.endYear}
                    onChange={(e) => onUpdate({ endYear: e.target.value })}
                    placeholder="e.g., 2025"
                    aria-invalid={Boolean(errors?.endYear)}
                    aria-describedby={
                      errors?.endYear ? `edu-endYear-err-${entry.id}` : undefined
                    }
                    className={getInputClass('endYear')}
                  />
                  <FieldError
                    id={`edu-endYear-err-${entry.id}`}
                    message={errors?.endYear}
                  />
                </div>
              ) : (
                <div>
                  <label
                    htmlFor={`edu-expectedYear-${entry.id}`}
                    className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                  >
                    Expected Graduation Year{' '}
                    <span className="text-xs font-normal text-[#6B5B45]">
                      (Optional)
                    </span>
                  </label>
                  <input
                    id={`edu-expectedYear-${entry.id}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={entry.expectedGraduationYear}
                    onChange={(e) =>
                      onUpdate({ expectedGraduationYear: e.target.value })
                    }
                    placeholder="e.g., 2027 (leave blank for Present)"
                    aria-invalid={Boolean(errors?.expectedGraduationYear)}
                    aria-describedby={
                      errors?.expectedGraduationYear
                        ? `edu-expectedYear-err-${entry.id}`
                        : undefined
                    }
                    className={getInputClass('expectedGraduationYear')}
                  />
                  <FieldError
                    id={`edu-expectedYear-err-${entry.id}`}
                    message={errors?.expectedGraduationYear}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Grade Options */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <GradeInput
              entryId={entry.id}
              gradeType={entry.gradeType}
              gradeValue={entry.gradeValue}
              gradeScale={entry.gradeScale}
              errors={errors}
              onChange={onUpdate}
            />
          </div>

          {/* Academic Achievements */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <label
              htmlFor={`edu-achievements-${entry.id}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Academic Achievements or Description{' '}
              <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
            </label>
            <textarea
              id={`edu-achievements-${entry.id}`}
              rows={3}
              value={entry.achievements}
              onChange={(e) => onUpdate({ achievements: e.target.value })}
              placeholder="e.g., Dean's List, relevant coursework, thesis topic, or academic honors..."
              className={getInputClass('achievements')}
            />
          </div>
        </div>
      )}
    </article>
  );
}
