import '../../styles/resumeDocument.css';

function resolveQualificationText(entry) {
  const qual = (entry.qualification || '').trim();
  const custom = (entry.customQualification || '').trim();
  const resolved = qual === 'Other' ? custom : qual;
  const field = (entry.fieldOfStudy || '').trim();

  if (resolved && field) return `${resolved} in ${field}`;
  return resolved || field;
}

function formatPreviewDuration(entry) {
  const start = (entry.startYear || '').trim();
  if (entry.currentlyStudying) {
    const exp = (entry.expectedGraduationYear || '').trim();
    const right = exp ? `Expected ${exp}` : 'Present';
    return start ? `${start} – ${right}` : right;
  }
  const end = (entry.endYear || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

function formatPreviewGrade(entry) {
  const type = entry.gradeType || 'Not Applicable';
  const val = (entry.gradeValue || '').trim();
  const scale = (entry.gradeScale || '').trim();
  if (type === 'Not Applicable' || !val) return '';
  if (type === 'Percentage') return `Percentage: ${val}%`;
  if (type === 'CGPA' || type === 'GPA') {
    return scale ? `${type}: ${val} / ${scale}` : `${type}: ${val}`;
  }
  return `Grade: ${val}`;
}

function hasRenderableFields(entry) {
  return Boolean(
    (entry.institutionName || '').trim() ||
      (entry.qualification || '').trim() ||
      (entry.customQualification || '').trim() ||
      (entry.fieldOfStudy || '').trim() ||
      (entry.universityOrBoard || '').trim() ||
      (entry.location || '').trim() ||
      (entry.startYear || '').trim() ||
      (entry.endYear || '').trim() ||
      (entry.expectedGraduationYear || '').trim() ||
      entry.currentlyStudying ||
      (entry.gradeType !== 'Not Applicable' && (entry.gradeValue || '').trim()) ||
      (entry.achievements || '').trim()
  );
}

/**
 * Pure black-on-white (#000000 on #FFFFFF) Education section preview.
 * Hidden automatically when explicitly skipped or when no education data exists.
 */
export default function EducationPreview({ education, isSkipped }) {
  if (isSkipped) return null;

  const list = Array.isArray(education)
    ? education.filter(hasRenderableFields)
    : [];

  if (list.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Education Preview">
      <h3 className="resume-section-heading text-xs">Education</h3>
      <hr className="resume-rule" />

      <div className="space-y-3">
        {list.map((entry) => {
          const titleLine = resolveQualificationText(entry);
          const duration = formatPreviewDuration(entry);
          const institution = (entry.institutionName || '').trim();
          const board = (entry.universityOrBoard || '').trim();
          const location = (entry.location || '').trim();
          const gradeText = formatPreviewGrade(entry);
          const achievementsLines = (entry.achievements || '')
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

          const institutionMeta = [institution, board, location]
            .filter(Boolean)
            .join(' | ');

          return (
            <div key={entry.id} className="text-[11px] leading-snug">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-bold break-words">
                  {titleLine || institution || 'Qualification'}
                </span>
                {duration && (
                  <span className="font-medium shrink-0">{duration}</span>
                )}
              </div>

              {titleLine && institutionMeta && (
                <p className="mt-0.5 break-words">{institutionMeta}</p>
              )}
              {!titleLine && (board || location) && (
                <p className="mt-0.5 break-words">
                  {[board, location].filter(Boolean).join(' | ')}
                </p>
              )}

              {gradeText && <p className="mt-0.5">{gradeText}</p>}

              {achievementsLines.length > 0 && (
                <ul className="resume-list mt-1">
                  {achievementsLines.map((line, idx) => (
                    <li key={idx} className="break-words">
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
