import '../../styles/resumeDocument.css';
import { formatYearMonthLabel, validateOptionalUrl } from '../../utils/validation';

function resolveProjectType(entry) {
  if (entry.projectType === 'Other') {
    return (entry.customProjectType || '').trim();
  }
  return (entry.projectType || '').trim();
}

function formatDuration(entry) {
  const start = formatYearMonthLabel(entry.startDate);
  if (entry.status === 'In Progress') {
    return start ? `${start} – Present` : '';
  }
  const end = formatYearMonthLabel(entry.endDate);
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

function cleanBullets(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

function isSafeHttpUrl(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) return false;
  return !validateOptionalUrl(trimmed);
}

function hasRenderableFields(entry) {
  const techs = Array.isArray(entry.technologies)
    ? entry.technologies.filter((t) => typeof t === 'string' && t.trim())
    : [];
  return Boolean(
    (entry.title || '').trim() ||
      resolveProjectType(entry) ||
      (entry.role || '').trim() ||
      formatDuration(entry) ||
      techs.length > 0 ||
      (entry.description || '').trim() ||
      cleanBullets(entry.keyFeatures).length > 0 ||
      cleanBullets(entry.contributions).length > 0 ||
      cleanBullets(entry.achievements).length > 0 ||
      (entry.githubUrl || '').trim() ||
      (entry.liveUrl || '').trim()
  );
}

/**
 * Pure black-on-white (#000000 on #FFFFFF) PROJECTS preview section.
 * Hidden when skipped or empty. Renders safe clickable links in plain black text.
 */
export default function ProjectsPreview({ projects, isSkipped }) {
  if (isSkipped) return null;

  const list = Array.isArray(projects)
    ? projects.filter(hasRenderableFields)
    : [];

  if (list.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Projects Preview">
      <h3 className="resume-section-heading text-xs">Projects</h3>
      <hr className="resume-rule" />

      <div className="space-y-3">
        {list.map((entry) => {
          const title = (entry.title || '').trim();
          const projectType = resolveProjectType(entry);
          const role = (entry.role || '').trim();
          const duration = formatDuration(entry);
          const technologies = Array.isArray(entry.technologies)
            ? entry.technologies.map((t) => t.trim()).filter(Boolean)
            : [];
          const description = (entry.description || '').trim();
          const features = cleanBullets(entry.keyFeatures);
          const contributions = cleanBullets(entry.contributions);
          const achievements = cleanBullets(entry.achievements);
          const allBullets = [...features, ...contributions, ...achievements];
          const githubUrl = (entry.githubUrl || '').trim();
          const liveUrl = (entry.liveUrl || '').trim();

          const metaLine = [projectType, role].filter(Boolean).join(' | ');

          return (
            <div key={entry.id} className="text-[11px] leading-snug">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-bold break-words">
                  {title || 'Untitled Project'}
                </span>
                {duration && (
                  <span className="font-medium shrink-0">{duration}</span>
                )}
              </div>

              {metaLine && <p className="mt-0.5 break-words">{metaLine}</p>}

              {technologies.length > 0 && (
                <p className="mt-0.5 break-words">
                  <span className="font-bold">Technologies:</span>{' '}
                  {technologies.join(', ')}
                </p>
              )}

              {description && (
                <p className="mt-1 whitespace-pre-line break-words">
                  {description}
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

              {(githubUrl || liveUrl) && (
                <div className="mt-1 space-y-0.5">
                  {githubUrl && (
                    <p className="break-all">
                      <span className="font-bold">GitHub:</span>{' '}
                      {isSafeHttpUrl(githubUrl) ? (
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {githubUrl}
                        </a>
                      ) : (
                        <span>{githubUrl}</span>
                      )}
                    </p>
                  )}
                  {liveUrl && (
                    <p className="break-all">
                      <span className="font-bold">Live URL:</span>{' '}
                      {isSafeHttpUrl(liveUrl) ? (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {liveUrl}
                        </a>
                      ) : (
                        <span>{liveUrl}</span>
                      )}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
