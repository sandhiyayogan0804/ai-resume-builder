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
  PROJECT_TYPE_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  MONTH_OPTIONS,
  formatYearMonthLabel,
  validateProjectEntry,
} from '../../utils/validation';
import ProjectTechnologyInput from './ProjectTechnologyInput';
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

function formatProjectDurationSummary(entry) {
  const start = formatYearMonthLabel(entry.startDate);
  if (entry.status === 'In Progress') {
    return start ? `${start} – Present` : 'In Progress';
  }
  const end = formatYearMonthLabel(entry.endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

/**
 * Single collapsible Project card supporting project metadata, dates,
 * technology chips, multiline description, bullet editors, URL validation,
 * reordering, and delete confirmation trigger.
 */
export default function ProjectEntry({
  entry,
  index,
  totalCount,
  expanded,
  errors,
  savedSkills,
  onToggleExpand,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onRequestDelete,
}) {
  const validation = validateProjectEntry(entry);
  const resolvedType =
    entry.projectType === 'Other'
      ? (entry.customProjectType || '').trim()
      : (entry.projectType || '').trim();

  const titleLabel = (entry.title || '').trim() || `Project ${index + 1}`;
  const durationLabel = formatProjectDurationSummary(entry);
  const techCount = Array.isArray(entry.technologies)
    ? entry.technologies.length
    : 0;

  const startParts = splitYearMonth(entry.startDate);
  const endParts = splitYearMonth(entry.endDate);
  const isInProgress = entry.status === 'In Progress';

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
      {/* Card Header */}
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
                {titleLabel}
              </h3>

              {entry.status && entry.status !== 'Not Specified' && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#8B0000] text-[#FFF8E7] border border-[#C9A86A]">
                  {entry.status}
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
              {resolvedType ? <span>{resolvedType}</span> : <span>Project</span>}
              {durationLabel && <span> &bull; {durationLabel}</span>}
              {techCount > 0 && (
                <span>
                  {' '}
                  &bull; {techCount}{' '}
                  {techCount === 1 ? 'technology' : 'technologies'}
                </span>
              )}
            </p>
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${titleLabel} up`}
            title="Move Up"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalCount - 1}
            aria-label={`Move ${titleLabel} down`}
            title="Move Down"
            className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? `Collapse ${titleLabel}` : `Edit ${titleLabel}`}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>{expanded ? 'Collapse' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            aria-label={`Delete ${titleLabel}`}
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
          {/* Title, Type, Role, Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor={`prj-title-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Project Title{' '}
                <span className="text-[#8B0000]" aria-hidden="true">*</span>
              </label>
              <input
                id={`prj-title-${entry.id}`}
                type="text"
                required
                value={entry.title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="e.g., Campus Library Management Portal"
                aria-invalid={Boolean(errors?.title)}
                aria-describedby={
                  errors?.title ? `prj-title-err-${entry.id}` : undefined
                }
                className={getInputClass('title')}
              />
              <FieldError
                id={`prj-title-err-${entry.id}`}
                message={errors?.title}
              />
            </div>

            <div>
              <label
                htmlFor={`prj-type-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Project Type{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <select
                id={`prj-type-${entry.id}`}
                value={entry.projectType}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdate({
                    projectType: val,
                    customProjectType:
                      val === 'Other' ? entry.customProjectType : '',
                  });
                }}
                className={getInputClass('projectType')}
              >
                <option value="">Select project type</option>
                {PROJECT_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`prj-status-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Project Status{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <select
                id={`prj-status-${entry.id}`}
                value={entry.status || 'Not Specified'}
                onChange={(e) => onUpdate({ status: e.target.value })}
                className={getInputClass('status')}
              >
                {PROJECT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {entry.projectType === 'Other' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor={`prj-customType-${entry.id}`}
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Custom Project Type{' '}
                  <span className="text-[#8B0000]" aria-hidden="true">*</span>
                </label>
                <input
                  id={`prj-customType-${entry.id}`}
                  type="text"
                  required
                  value={entry.customProjectType}
                  onChange={(e) =>
                    onUpdate({ customProjectType: e.target.value })
                  }
                  placeholder="e.g., Hackathon Prototype"
                  aria-invalid={Boolean(errors?.customProjectType)}
                  className={getInputClass('customProjectType')}
                />
                <FieldError
                  id={`prj-customType-err-${entry.id}`}
                  message={errors?.customProjectType}
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor={`prj-role-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Project Role{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`prj-role-${entry.id}`}
                type="text"
                value={entry.role}
                onChange={(e) => onUpdate({ role: e.target.value })}
                placeholder="e.g., Lead Frontend Developer / Solo Developer"
                className={getInputClass('role')}
              />
            </div>
          </div>

          {/* Optional Project Duration */}
          <div className="pt-3 border-t border-[#C9A86A]/50 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                Start Month &amp; Year{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Project start month"
                  value={startParts.month}
                  onChange={(e) =>
                    onUpdate({
                      startDate: combineYearMonth(
                        startParts.year,
                        e.target.value
                      ),
                    })
                  }
                  className={getInputClass('startDate')}
                >
                  <option value="">Month</option>
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  aria-label="Project start year"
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
                  className={getInputClass('startDate')}
                />
              </div>
              <FieldError
                id={`prj-startDate-err-${entry.id}`}
                message={errors?.startDate}
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                End Month &amp; Year{' '}
                <span className="text-xs font-normal text-[#6B5B45]">
                  {isInProgress ? '(Disabled while In Progress)' : '(Optional)'}
                </span>
              </span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Project end month"
                  disabled={isInProgress}
                  value={isInProgress ? '' : endParts.month}
                  onChange={(e) =>
                    onUpdate({
                      endDate: combineYearMonth(endParts.year, e.target.value),
                    })
                  }
                  className={getInputClass('endDate')}
                >
                  <option value="">{isInProgress ? 'Present' : 'Month'}</option>
                  {MONTH_OPTIONS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  aria-label="Project end year"
                  disabled={isInProgress}
                  value={isInProgress ? '' : endParts.year}
                  onChange={(e) =>
                    onUpdate({
                      endDate: combineYearMonth(e.target.value, endParts.month),
                    })
                  }
                  placeholder={isInProgress ? 'Present' : 'YYYY'}
                  className={getInputClass('endDate')}
                />
              </div>
              <FieldError
                id={`prj-endDate-err-${entry.id}`}
                message={errors?.endDate}
              />
            </div>
          </div>

          {/* Technologies Used */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <ProjectTechnologyInput
              projectId={entry.id}
              technologies={entry.technologies}
              savedSkills={savedSkills}
              onChange={(nextTech) => onUpdate({ technologies: nextTech })}
            />
          </div>

          {/* Multiline Project Description */}
          <div className="pt-3 border-t border-[#C9A86A]/50">
            <label
              htmlFor={`prj-desc-${entry.id}`}
              className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
            >
              Project Description{' '}
              <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
            </label>
            <textarea
              id={`prj-desc-${entry.id}`}
              rows={3}
              value={entry.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Summarize the project goal, scope, and what you built..."
              className={getInputClass('description')}
            />
          </div>

          {/* Key Features, Individual Contributions, Achievements */}
          <div className="pt-3 border-t border-[#C9A86A]/50 space-y-5">
            <BulletPointEditor
              idPrefix={`prj-feat-${entry.id}`}
              label="Key Features"
              placeholder="e.g., Role-based book catalog search and reservation status view"
              addLabel="Add Feature"
              items={entry.keyFeatures}
              onChange={(next) => onUpdate({ keyFeatures: next })}
            />

            <BulletPointEditor
              idPrefix={`prj-contrib-${entry.id}`}
              label="Individual Contributions"
              placeholder="e.g., Designed normalized database tables and REST API endpoints"
              addLabel="Add Contribution"
              items={entry.contributions}
              onChange={(next) => onUpdate({ contributions: next })}
            />

            <BulletPointEditor
              idPrefix={`prj-ach-${entry.id}`}
              label="Project Achievements"
              placeholder="e.g., Selected for department project showcase"
              addLabel="Add Achievement"
              items={entry.achievements}
              onChange={(next) => onUpdate({ achievements: next })}
            />
          </div>

          {/* Project Links */}
          <div className="pt-3 border-t border-[#C9A86A]/50 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`prj-github-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                GitHub Repository URL{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`prj-github-${entry.id}`}
                type="url"
                value={entry.githubUrl}
                onChange={(e) => onUpdate({ githubUrl: e.target.value })}
                placeholder="https://github.com/username/project-repo"
                aria-invalid={Boolean(errors?.githubUrl)}
                className={getInputClass('githubUrl')}
              />
              <FieldError
                id={`prj-github-err-${entry.id}`}
                message={errors?.githubUrl}
              />
            </div>

            <div>
              <label
                htmlFor={`prj-live-${entry.id}`}
                className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
              >
                Live Project URL{' '}
                <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
              </label>
              <input
                id={`prj-live-${entry.id}`}
                type="url"
                value={entry.liveUrl}
                onChange={(e) => onUpdate({ liveUrl: e.target.value })}
                placeholder="https://your-project-demo.example.com"
                aria-invalid={Boolean(errors?.liveUrl)}
                className={getInputClass('liveUrl')}
              />
              <FieldError
                id={`prj-live-err-${entry.id}`}
                message={errors?.liveUrl}
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
