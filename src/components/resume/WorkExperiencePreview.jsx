import '../../styles/resumeDocument.css';
import { formatYearMonthLabel } from '../../utils/validation';

function resolveEmploymentType(entry) {
  if (entry.employmentType === 'Other') {
    return (entry.customEmploymentType || '').trim();
  }
  return (entry.employmentType || '').trim();
}

function formatDuration(entry) {
  const start = formatYearMonthLabel(entry.startDate);
  if (entry.currentlyWorking) {
    return start ? `${start} – Present` : 'Present';
  }
  const end = formatYearMonthLabel(entry.endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

function cleanBullets(list) {
  if (!Array.isArray(list)) return [];
  return list.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

function hasRenderableFields(entry) {
  return Boolean(
    (entry.companyName || '').trim() ||
      (entry.jobTitle || '').trim() ||
      resolveEmploymentType(entry) ||
      (entry.department || '').trim() ||
      (entry.location || '').trim() ||
      (entry.workMode || '').trim() ||
      formatYearMonthLabel(entry.startDate) ||
      (!entry.currentlyWorking && formatYearMonthLabel(entry.endDate)) ||
      entry.currentlyWorking ||
      cleanBullets(entry.responsibilities).length > 0 ||
      cleanBullets(entry.achievements).length > 0 ||
      (entry.technologies || '').trim()
  );
}

/**
 * Pure black-on-white (#000000 on #FFFFFF) Work Experience preview section.
 * Hidden completely when skipped (Fresher) or when no renderable experience exists.
 */
export default function WorkExperiencePreview({ workExperience, isSkipped }) {
  if (isSkipped) return null;

  const list = Array.isArray(workExperience)
    ? workExperience.filter(hasRenderableFields)
    : [];

  if (list.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Work Experience Preview">
      <h3 className="resume-section-heading text-xs">Work Experience</h3>
      <hr className="resume-rule" />

      <div className="space-y-3">
        {list.map((entry) => {
          const jobTitle = (entry.jobTitle || '').trim();
          const company = (entry.companyName || '').trim();
          const empType = resolveEmploymentType(entry);
          const department = (entry.department || '').trim();
          const location = (entry.location || '').trim();
          const workMode = (entry.workMode || '').trim();
          const duration = formatDuration(entry);
          const responsibilities = cleanBullets(entry.responsibilities);
          const achievements = cleanBullets(entry.achievements);
          const technologies = (entry.technologies || '').trim();

          const titleWithType =
            jobTitle && empType
              ? `${jobTitle} (${empType})`
              : jobTitle || empType;

          const subMeta = [company, department, location, workMode]
            .filter(Boolean)
            .join(' | ');

          const allBullets = [...responsibilities, ...achievements];

          return (
            <div key={entry.id} className="text-[11px] leading-snug">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-bold break-words">
                  {titleWithType || company || 'Role'}
                </span>
                {duration && (
                  <span className="font-medium shrink-0">{duration}</span>
                )}
              </div>

              {titleWithType && subMeta && (
                <p className="mt-0.5 break-words">{subMeta}</p>
              )}
              {!titleWithType && (department || location || workMode) && (
                <p className="mt-0.5 break-words">
                  {[department, location, workMode].filter(Boolean).join(' | ')}
                </p>
              )}

              {allBullets.length > 0 && (
                <ul className="resume-list mt-1">
                  {allBullets.map((bullet, idx) => (
                    <li key={idx} className="break-words">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

              {technologies && (
                <p className="mt-1 break-words">
                  <span className="font-bold">Technologies / Tools:</span>{' '}
                  {technologies}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
