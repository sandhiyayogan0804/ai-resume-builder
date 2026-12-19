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
import {
  EMPLOYMENT_TYPE_OPTIONS,
  WORK_MODE_OPTIONS,
  MONTH_OPTIONS,
  formatYearMonthLabel,
  validateWorkExperienceEntry,
} from '../../utils/validation';
import BulletPointEditor from './BulletPointEditor';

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

function splitYearMonth(value) {
  const raw = typeof value === 'string' ? value : '';
  const parts = raw.split('-');
  return {
    year: parts[0] || '',
    month: parts[1] || '',
  };
}

function combineYearMonth(year, month) {
  const y = (year || '').replace(/\D/g, '').slice(0, 4);
  const m = month || '';
  if (!y && !m) return '';
  return `${y}-${m}`;
}

function formatDurationSummary(entry) {
  const startLabel = formatYearMonthLabel(entry.startDate);
  if (entry.currentlyWorking) {
    return startLabel ? `${startLabel} – Present` : 'Present';
  }
  const endLabel = formatYearMonthLabel(entry.endDate);
  if (startLabel && endLabel) return `${startLabel} – ${endLabel}`;
  return startLabel || endLabel || 'Duration not set';
}

/**
 * Single collapsible Work Experience card supporting editing, Month/Year selectors,
 * Currently Working toggle, dynamic bullet editors, reordering, and delete request.
 */
export default function WorkExperienceEntry({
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
  const validation = validateWorkExperienceEntry(entry);
  const resolvedEmpType =
    entry.employmentType === 'Other'
      ? (entry.customEmploymentType || '').trim()
      : (entry.employmentType || '').trim();

  const companyLabel =
    (entry.companyName || '').trim() || `Work Experience ${index + 1}`;
  const titleLabel = (entry.jobTitle || '').trim() || 'Role not specified';
  const durationLabel = formatDurationSummary(entry);

  const startParts = splitYearMonth(entry.startDate);
  const endParts = splitYearMonth(entry.endDate);

  const inputBase =
    'w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none transition-colors disabled:bg-[#E8D5A8]/35 disabled:text-[#6B5B45] disabled:cursor-not-allowed';

  const getInputClass = (fieldName) =>
    `${inputBase} ${
      errors?.[fieldName]
        ? 'border-[#8B0000] focus:border-[#8B0000]'
        : 'border-[#C9A86A] focus:border-[#8B0000]'
    }`;

  return (
    <article className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-sm overflow-hidden">
      {/* Card Summary Header */}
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
                {companyLabel}
              </h3>

              {entry.currentlyWorking && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] border border-[#C9A86A]">
                  Currently Working
                </span>
              )}

              {validation.isValid ? (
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
              <span>{titleLabel}</span>
              {resolvedEmpType && <span> &bull; {resolvedEmpType}</span>}
              <span> &bull; {durationLabel}</span>
            </p>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${companyLabel} up`}
            title="Move Up"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalCount - 1}
            aria-label={`Move ${companyLabel} down`}
            title="Move Down"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? `Collapse ${companyLabel}` : `Edit ${companyLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>{expanded ? 'Collapse' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Delete ${companyLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Expanded Editable Body */}
      {expanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Company & Job Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`exp-company-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Company or Organization Name{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`exp-company-${entry.id}`}
                type="text"
                required
                value={entry.companyName}
                onChange={(e) => onUpdate({ companyName: e.target.value })}
                placeholder="e.g., Acme Software Solutions"
                aria-invalid={Boolean(errors?.companyName)}
                aria-describedby={
                  errors?.companyName ? `exp-company-err-${entry.id}` : undefined
                }
                className={getInputClass('companyName')}
              />
              <FieldError
                id={`exp-company-err-${entry.id}`}
                message={errors?.companyName}
              />
            </div>

            <div>
              <label
                htmlFor={`exp-jobTitle-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Job Title or Designation{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`exp-jobTitle-${entry.id}`}
                type="text"
                required
                value={entry.jobTitle}
                onChange={(e) => onUpdate({ jobTitle: e.target.value })}
                placeholder="e.g., Software Developer Intern"
                aria-invalid={Boolean(errors?.jobTitle)}
                aria-describedby={
                  errors?.jobTitle ? `exp-jobTitle-err-${entry.id}` : undefined
                }
                className={getInputClass('jobTitle')}
              />
              <FieldError
                id={`exp-jobTitle-err-${entry.id}`}
                message={errors?.jobTitle}
              />
            </div>
          </div>

          {/* Optional Employment Type, Department, Location, Work Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`exp-empType-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Employment Type{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <select
                id={`exp-empType-${entry.id}`}
                value={entry.employmentType}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate({
                    employmentType: val,
                    customEmploymentType:
                      val === 'Other' ? entry.customEmploymentType : '',
                  });
                }}
                className={getInputClass('employmentType')}
              >
                <option value="">Select employment type</option>
                {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`exp-workMode-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Work Mode{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <select
                id={`exp-workMode-${entry.id}`}
                value={entry.workMode}
                onChange={(e) => onUpdate({ workMode: e.target.value })}
                className={getInputClass('workMode')}
              >
                <option value="">Select work mode</option>
                {WORK_MODE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {entry.employmentType === 'Other' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor={`exp-customType-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Custom Employment Type{' '}
                  <span className="text-[#8B0000]" aria-hidden="true">*</span>
                </label>
                <input
                  id={`exp-customType-${entry.id}`}
                  type="text"
                  required
                  value={entry.customEmploymentType}
                  onChange={(e) =>
                    onUpdate({ customEmploymentType: e.target.value })
                  }
                  placeholder="e.g., Graduate Trainee / Visiting Fellow"
                  aria-invalid={Boolean(errors?.customEmploymentType)}
                  aria-describedby={
                    errors?.customEmploymentType
                      ? `exp-customType-err-${entry.id}`
                      : undefined
                  }
                  className={getInputClass('customEmploymentType')}
                />
                <FieldError
                  id={`exp-customType-err-${entry.id}`}
                  message={errors?.customEmploymentType}
                />
              </div>
            )}

            <div>
              <label
                htmlFor={`exp-department-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Department{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`exp-department-${entry.id}`}
                type="text"
                value={entry.department}
                onChange={(e) => onUpdate({ department: e.target.value })}
                placeholder="e.g., Product Engineering"
                className={getInputClass('department')}
              />
            </div>

            <div>
              <label
                htmlFor={`exp-location-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Job Location{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`exp-location-${entry.id}`}
                type="text"
                value={entry.location}
                onChange={(e) => onUpdate({ location: e.target.value })}
                placeholder="e.g., Hyderabad, India"
                className={getInputClass('location')}
              />
            </div>
          </div>

          {/* Dates & Currently Working Here */}
          <div className="pt-3 border-t border-[#C9A86A]/50 space-y-3">
            <div className="flex items-center gap-2.5">
              <input
                id={`exp-current-${entry.id}`}
                type="checkbox"
                checked={Boolean(entry.currentlyWorking)}
                onChange={(e) =>
                  onUpdate({ currentlyWorking: e.target.checked })
                }
                className="w-4 h-4 accent-[#8B0000] cursor-pointer"
              />
              <label
                htmlFor={`exp-current-${entry.id}`}
                className="text-sm font-medium text-[#1A1A1A] cursor-pointer"
              >
                Currently Working Here
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Start Month & Year */}
              <div>
                <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                  Start Month &amp; Year{' '}
                  <span className="text-[#8B0000]" aria-hidden="true">*</span>
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`exp-startMonth-${entry.id}`} className="sr-only">
                      Start Month
                    </label>
                    <select
                      id={`exp-startMonth-${entry.id}`}
                      value={startParts.month}
                      onChange={(e) =>
                        onUpdate({
                          startDate: combineYearMonth(
                            startParts.year,
                            e.target.value
                          ),
                        })
                      }
                      aria-invalid={Boolean(errors?.startDate)}
                      className={getInputClass('startDate')}
                    >
                      <option value="">Month</option>
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`exp-startYear-${entry.id}`} className="sr-only">
                      Start Year
                    </label>
                    <input
                      id={`exp-startYear-${entry.id}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={startParts.year}
                      onChange={(e) =>
                        onUpdate({
                          startDate: combineYearMonth(
                            e.target.value,
                            startParts.month
                          ),
                        })
                      }
                      placeholder="YYYY"
                      aria-invalid={Boolean(errors?.startDate)}
                      className={getInputClass('startDate')}
                    />
                  </div>
                </div>
                <FieldError
                  id={`exp-startDate-err-${entry.id}`}
                  message={errors?.startDate}
                />
              </div>

              {/* End Month & Year (disabled when Currently Working Here) */}
              <div>
                <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                  End Month &amp; Year{' '}
                  {!entry.currentlyWorking && (
                    <span className="text-[#8B0000]" aria-hidden="true">*</span>
                  )}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`exp-endMonth-${entry.id}`} className="sr-only">
                      End Month
                    </label>
                    <select
                      id={`exp-endMonth-${entry.id}`}
                      disabled={Boolean(entry.currentlyWorking)}
                      value={entry.currentlyWorking ? '' : endParts.month}
                      onChange={(e) =>
                        onUpdate({
                          endDate: combineYearMonth(
                            endParts.year,
                            e.target.value
                          ),
                        })
                      }
                      aria-invalid={Boolean(errors?.endDate)}
                      className={getInputClass('endDate')}
                    >
                      <option value="">
                        {entry.currentlyWorking ? 'Present' : 'Month'}
                      </option>
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`exp-endYear-${entry.id}`} className="sr-only">
                      End Year
                    </label>
                    <input
                      id={`exp-endYear-${entry.id}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      disabled={Boolean(entry.currentlyWorking)}
                      value={entry.currentlyWorking ? '' : endParts.year}
                      onChange={(e) =>
                        onUpdate({
                          endDate: combineYearMonth(
                            e.target.value,
                            endParts.month
                          ),
                        })
                      }
                      placeholder={entry.currentlyWorking ? 'Present' : 'YYYY'}
                      aria-invalid={Boolean(errors?.endDate)}
                      className={getInputClass('endDate')}
                    />
                  </div>
                </div>
                <FieldError
                  id={`exp-endDate-err-${entry.id}`}
                  message={errors?.endDate}
                />
              </div>
            </div>
          </div>

          {/* Dynamic Job Responsibilities Editor */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <BulletPointEditor
              idPrefix={`exp-resp-${entry.id}`}
              label="Job Responsibilities"
              helperText="Describe your key duties and contributions in this role."
              placeholder="e.g., Built responsive dashboard views in React and Tailwind CSS"
              addLabel="Add Responsibility"
              items={entry.responsibilities}
              onChange={(next) => onUpdate({ responsibilities: next })}
            />
          </div>

          {/* Dynamic Professional Achievements Editor */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <BulletPointEditor
              idPrefix={`exp-ach-${entry.id}`}
              label="Professional Achievements"
              helperText="Optional notable outcomes, recognitions, or milestones you achieved."
              placeholder="e.g., Documented onboarding runbook adopted by new team members"
              addLabel="Add Achievement"
              items={entry.achievements}
              onChange={(next) => onUpdate({ achievements: next })}
            />
          </div>

          {/* Technologies or Tools Used */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <label
              htmlFor={`exp-tech-${entry.id}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Technologies or Tools Used{' '}
              <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
            </label>
            <input
              id={`exp-tech-${entry.id}`}
              type="text"
              value={entry.technologies}
              onChange={(e) => onUpdate({ technologies: e.target.value })}
              placeholder="e.g., React.js, Node.js, PostgreSQL, Git"
              className={getInputClass('technologies')}
            />
          </div>
        </div>
      )}
    </article>
  );
}
