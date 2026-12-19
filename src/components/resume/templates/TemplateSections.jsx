import '../../../styles/resumeCustomization.css';
import {
  formatYearMonthLabel,
  validateOptionalUrl,
} from '../../../utils/validation';
import {
  formatSectionHeadingLabel,
  getBulletMarker,
} from '../../../utils/resumeStyleResolver';

export function extractPersonalInfo(resume) {
  const pi = resume?.personalInformation || {};
  const fullName = (pi.fullName || '').trim();
  const professionalTitle = (pi.professionalTitle || '').trim();
  const email = (pi.email || '').trim();
  const phone = (pi.phone || '').trim();
  const location = [pi.city, pi.state, pi.country]
    .map((v) => (v || '').trim())
    .filter(Boolean)
    .join(', ');
  const links = [
    pi.linkedin?.trim() ? { label: 'LinkedIn', url: pi.linkedin.trim() } : null,
    pi.github?.trim() ? { label: 'GitHub', url: pi.github.trim() } : null,
    pi.portfolio?.trim() ? { label: 'Portfolio', url: pi.portfolio.trim() } : null,
  ].filter(Boolean);

  return {
    fullName,
    professionalTitle,
    contactParts: [email, phone, location].filter(Boolean),
    links,
    showPhoto: Boolean(pi.includePhoto && pi.profilePhoto),
    profilePhoto: pi.profilePhoto || null,
  };
}

export function extractIntroduction(resume) {
  const type = resume?.selectedIntroductionType || 'Professional Summary';
  if (type === 'None') return null;

  const isObjective = type === 'Career Objective';
  const text = (
    (isObjective ? resume?.careerObjective : resume?.professionalSummary) || ''
  ).trim();
  if (!text) return null;

  return {
    heading: isObjective ? 'Career Objective' : 'Professional Summary',
    text,
  };
}

function isSafeHttp(url) {
  return Boolean(url && !validateOptionalUrl(url));
}

export function renderLinkText(url, { plainTextOnly = false } = {}) {
  if (!plainTextOnly && isSafeHttp(url)) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
        {url}
      </a>
    );
  }
  return <span>{url}</span>;
}

/**
 * Shared pure B&W section divider honoring solid, thin, double, dashed, or none.
 */
export function ResumeSectionDivider({
  dividerStyle = 'solid',
  dividerThicknessPx = 1,
  fallbackRuleClass = 'tpl-rule-solid',
}) {
  if (dividerStyle === 'none') {
    return <div className="tpl-rule-none" aria-hidden="true" />;
  }
  if (dividerStyle === 'double') {
    return <hr className="tpl-rule-double" />;
  }
  if (dividerStyle === 'dashed') {
    return (
      <hr
        className="tpl-rule-dashed"
        style={{ borderTopWidth: `${dividerThicknessPx || 1}px` }}
      />
    );
  }
  if (dividerStyle === 'thin') {
    return <hr className="tpl-rule-thin" />;
  }
  if (dividerStyle === 'solid') {
    return (
      <hr
        className="tpl-rule-solid"
        style={{ borderTopWidth: `${dividerThicknessPx || 1}px` }}
      />
    );
  }
  return fallbackRuleClass ? <hr className={fallbackRuleClass} /> : null;
}

/**
 * Shared pure B&W list renderer supporting disc (•), hyphen (-), or numbered (1., 2.) markers.
 */
export function ResumeBulletList({ items, bulletStyle = 'disc' }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <ul className="tpl-custom-bullet-list">
      {items.map((text, idx) => (
        <li key={idx} className="tpl-custom-bullet-item">
          <span className="tpl-custom-bullet-marker" aria-hidden="true">
            {getBulletMarker(bulletStyle, idx)}
          </span>
          <span className="tpl-custom-bullet-text">{text}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shared pure B&W section renderer configured by template typography/divider style
 * and optional Module 14 resolved customization styles.
 */
export function ResumeSectionBlock({
  heading,
  ruleClass = 'tpl-rule-solid',
  headingClass = 'text-xs font-bold uppercase tracking-wider',
  compact = false,
  resolved = null,
  children,
}) {
  const dividerStyle = resolved?.html?.dividerStyle;
  const dividerThicknessPx = resolved?.html?.dividerThicknessPx || 1;
  const headingCase = resolved?.html?.headingCase || 'uppercase';
  const displayHeading = formatSectionHeadingLabel(heading, headingCase);

  return (
    <section className={compact ? 'mt-2.5' : 'mt-4 tpl-custom-section'}>
      <h3 className={`${headingClass} ${!compact ? 'tpl-custom-heading' : ''}`}>
        {displayHeading}
      </h3>
      {dividerStyle ? (
        <ResumeSectionDivider
          dividerStyle={dividerStyle}
          dividerThicknessPx={dividerThicknessPx}
          fallbackRuleClass={ruleClass}
        />
      ) : (
        ruleClass && <hr className={ruleClass} />
      )}
      {children}
    </section>
  );
}

export function formatEducationGrade(entry) {
  if (
    !entry?.gradeType ||
    entry.gradeType === 'Not Applicable' ||
    !entry.gradeValue?.trim()
  ) {
    return '';
  }
  if (entry.gradeType === 'Percentage') {
    return `Percentage: ${entry.gradeValue.trim()}%`;
  }
  if (entry.gradeType === 'CGPA' || entry.gradeType === 'GPA') {
    return entry.gradeScale?.trim()
      ? `${entry.gradeType}: ${entry.gradeValue.trim()} / ${entry.gradeScale.trim()}`
      : `${entry.gradeType}: ${entry.gradeValue.trim()}`;
  }
  return `Grade: ${entry.gradeValue.trim()}`;
}

export function RenderEducationItems({ resume, compact = false, resolved = null }) {
  if (resume?.skippedSections?.education) return null;
  const bulletStyle = resolved?.html?.bulletStyle || 'disc';
  const list = Array.isArray(resume?.education) ? resume.education : [];
  const items = list.filter(
    (e) =>
      e &&
      ((e.institutionName || '').trim() ||
        (e.qualification || '').trim() ||
        (e.customQualification || '').trim() ||
        (e.fieldOfStudy || '').trim())
  );
  if (items.length === 0) return null;

  return (
    <div className={compact ? 'space-y-1.5' : 'tpl-custom-body'}>
      {items.map((entry) => {
        const qual =
          entry.qualification === 'Other'
            ? (entry.customQualification || '').trim()
            : (entry.qualification || '').trim();
        const field = (entry.fieldOfStudy || '').trim();
        const titleLine =
          qual && field ? `${qual} in ${field}` : qual || field;
        const start = (entry.startYear || '').trim();
        const endPart = entry.currentlyStudying
          ? entry.expectedGraduationYear?.trim()
            ? `Expected ${entry.expectedGraduationYear.trim()}`
            : 'Present'
          : (entry.endYear || '').trim();
        const duration =
          start && endPart ? `${start} – ${endPart}` : start || endPart;

        const meta = [
          entry.institutionName?.trim(),
          entry.universityOrBoard?.trim(),
          entry.location?.trim(),
        ]
          .filter(Boolean)
          .join(' | ');

        const grade = formatEducationGrade(entry);

        const lines = (entry.achievements || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        return (
          <div key={entry.id} className={compact ? 'text-[9.5px]' : 'tpl-custom-entry'}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">
                {titleLine || entry.institutionName?.trim()}
              </span>
              {duration && <span className="font-medium shrink-0">{duration}</span>}
            </div>
            {titleLine && meta && <p className="mt-0.5">{meta}</p>}
            {grade && <p className="mt-0.5">{grade}</p>}
            {!compact && lines.length > 0 && (
              <ResumeBulletList items={lines} bulletStyle={bulletStyle} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RenderExperienceItems({ resume, compact = false, resolved = null }) {
  if (resume?.skippedSections?.workExperience) return null;
  const bulletStyle = resolved?.html?.bulletStyle || 'disc';
  const list = Array.isArray(resume?.workExperience) ? resume.workExperience : [];
  const items = list.filter(
    (e) =>
      e &&
      ((e.companyName || '').trim() ||
        (e.jobTitle || '').trim() ||
        (e.responsibilities || []).some((r) => r?.trim()))
  );
  if (items.length === 0) return null;

  return (
    <div className={compact ? 'space-y-1.5' : 'tpl-custom-body'}>
      {items.map((entry) => {
        const empType =
          entry.employmentType === 'Other'
            ? (entry.customEmploymentType || '').trim()
            : (entry.employmentType || '').trim();
        const jobTitle = (entry.jobTitle || '').trim();
        const heading =
          jobTitle && empType ? `${jobTitle} (${empType})` : jobTitle || empType;

        const start = formatYearMonthLabel(entry.startDate);
        const end = entry.currentlyWorking
          ? 'Present'
          : formatYearMonthLabel(entry.endDate);
        const duration = start && end ? `${start} – ${end}` : start || end;

        const meta = [
          entry.companyName?.trim(),
          entry.department?.trim(),
          entry.location?.trim(),
          entry.workMode?.trim(),
        ]
          .filter(Boolean)
          .join(' | ');

        const bullets = [
          ...(entry.responsibilities || []),
          ...(entry.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        return (
          <div key={entry.id} className={compact ? 'text-[9.5px]' : 'tpl-custom-entry'}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">
                {heading || entry.companyName?.trim()}
              </span>
              {duration && <span className="font-medium shrink-0">{duration}</span>}
            </div>
            {heading && meta && <p className="mt-0.5">{meta}</p>}
            {bullets.length > 0 && (
              <ResumeBulletList
                items={compact ? bullets.slice(0, 2) : bullets}
                bulletStyle={bulletStyle}
              />
            )}
            {!compact && entry.technologies?.trim() && (
              <p className="mt-0.5">
                <span className="font-bold">Technologies / Tools:</span>{' '}
                {entry.technologies.trim()}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RenderSkillsItems({ resume, compact = false }) {
  if (resume?.skippedSections?.skills) return null;
  const skills = resume?.skills || {};
  const showProf = Boolean(skills.showProficiency);

  const cats = [
    { key: 'technicalSkills', label: 'Technical Skills', hasProf: true },
    { key: 'softSkills', label: 'Soft Skills', hasProf: false },
    { key: 'toolsAndTechnologies', label: 'Tools & Technologies', hasProf: true },
  ];

  const rows = cats
    .map((c) => {
      const list = Array.isArray(skills[c.key]) ? skills[c.key] : [];
      const text = list
        .map((item) => {
          const n = (item?.name || '').trim();
          if (!n) return '';
          if (
            showProf &&
            c.hasProf &&
            item.proficiency &&
            item.proficiency !== 'Not Specified'
          ) {
            return `${n} (${item.proficiency})`;
          }
          return n;
        })
        .filter(Boolean)
        .join(', ');
      return { key: c.key, label: c.label, text };
    })
    .filter((r) => r.text.length > 0);

  if (rows.length === 0) return null;

  return (
    <div className={`space-y-1 ${compact ? 'text-[9.5px]' : 'tpl-custom-body'}`}>
      {rows.map((r) => (
        <p key={r.key}>
          <span className="font-bold">{r.label}:</span> {r.text}
        </p>
      ))}
    </div>
  );
}

export function RenderLanguagesItems({ resume, compact = false }) {
  if (resume?.skippedSections?.skills) return null;
  const list = Array.isArray(resume?.skills?.languages)
    ? resume.skills.languages.filter((l) => l?.name?.trim())
    : [];
  if (list.length === 0) return null;

  return (
    <div className={`space-y-0.5 ${compact ? 'text-[9.5px]' : 'tpl-custom-body'}`}>
      {list.map((l) => {
        const hasProf = l.proficiency && l.proficiency !== 'Not Specified';
        return (
          <p key={l.id}>
            {hasProf ? `${l.name.trim()} – ${l.proficiency}` : l.name.trim()}
          </p>
        );
      })}
    </div>
  );
}

export function RenderProjectsItems({
  resume,
  compact = false,
  plainTextOnly = false,
  resolved = null,
}) {
  if (resume?.skippedSections?.projects) return null;
  const bulletStyle = resolved?.html?.bulletStyle || 'disc';
  const list = Array.isArray(resume?.projects) ? resume.projects : [];
  const items = list.filter(
    (p) =>
      p &&
      ((p.title || '').trim() ||
        (p.description || '').trim() ||
        (p.technologies || []).length > 0)
  );
  if (items.length === 0) return null;

  return (
    <div className={compact ? 'space-y-1.5' : 'tpl-custom-body'}>
      {items.map((p) => {
        const type =
          p.projectType === 'Other'
            ? (p.customProjectType || '').trim()
            : (p.projectType || '').trim();
        const start = formatYearMonthLabel(p.startDate);
        const duration =
          p.status === 'In Progress'
            ? start
              ? `${start} – Present`
              : ''
            : (() => {
                const end = formatYearMonthLabel(p.endDate);
                if (start && end) return `${start} – ${end}`;
                return start || end;
              })();

        const meta = [type, p.role?.trim()].filter(Boolean).join(' | ');
        const techs = Array.isArray(p.technologies)
          ? p.technologies.map((t) => t.trim()).filter(Boolean)
          : [];
        const bullets = [
          ...(p.keyFeatures || []),
          ...(p.contributions || []),
          ...(p.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        return (
          <div key={p.id} className={compact ? 'text-[9.5px]' : 'tpl-custom-entry'}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">{p.title?.trim()}</span>
              {duration && <span className="font-medium shrink-0">{duration}</span>}
            </div>
            {meta && <p className="mt-0.5">{meta}</p>}
            {techs.length > 0 && (
              <p className="mt-0.5">
                <span className="font-bold">Technologies:</span> {techs.join(', ')}
              </p>
            )}
            {p.description?.trim() && (
              <p className="mt-0.5 whitespace-pre-line">{p.description.trim()}</p>
            )}
            {!compact && bullets.length > 0 && (
              <ResumeBulletList items={bullets} bulletStyle={bulletStyle} />
            )}
            {!compact && (p.githubUrl?.trim() || p.liveUrl?.trim()) && (
              <div className="mt-0.5 space-y-0.5">
                {p.githubUrl?.trim() && (
                  <p className="break-all">
                    <span className="font-bold">GitHub:</span>{' '}
                    {renderLinkText(p.githubUrl.trim(), { plainTextOnly })}
                  </p>
                )}
                {p.liveUrl?.trim() && (
                  <p className="break-all">
                    <span className="font-bold">Live URL:</span>{' '}
                    {renderLinkText(p.liveUrl.trim(), { plainTextOnly })}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RenderCertificationsItems({
  resume,
  compact = false,
  plainTextOnly = false,
}) {
  if (resume?.skippedSections?.certifications) return null;
  const list = Array.isArray(resume?.certifications) ? resume.certifications : [];
  const items = list.filter(
    (c) => c && ((c.name || '').trim() || (c.issuingOrganization || '').trim())
  );
  if (items.length === 0) return null;

  return (
    <div className={compact ? 'space-y-1.5' : 'tpl-custom-body'}>
      {items.map((c) => {
        const issue = formatYearMonthLabel(c.issueDate);
        const dateText = c.doesNotExpire
          ? issue
            ? `Issued ${issue} | No Expiration`
            : 'No Expiration'
          : (() => {
              const exp = formatYearMonthLabel(c.expirationDate);
              if (issue && exp) return `Issued ${issue} | Expires ${exp}`;
              if (issue) return `Issued ${issue}`;
              if (exp) return `Expires ${exp}`;
              return '';
            })();

        return (
          <div key={c.id} className={compact ? 'text-[9.5px]' : 'tpl-custom-entry'}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">{c.name?.trim()}</span>
              {dateText && <span className="font-medium shrink-0">{dateText}</span>}
            </div>
            {c.issuingOrganization?.trim() && (
              <p className="mt-0.5">{c.issuingOrganization.trim()}</p>
            )}
            {!compact && c.showCredentialId && c.credentialId?.trim() && (
              <p className="mt-0.5">
                <span className="font-bold">Credential ID:</span>{' '}
                {c.credentialId.trim()}
              </p>
            )}
            {!compact && c.credentialUrl?.trim() && (
              <p className="mt-0.5 break-all">
                <span className="font-bold">Credential URL:</span>{' '}
                {renderLinkText(c.credentialUrl.trim(), { plainTextOnly })}
              </p>
            )}
            {!compact && c.description?.trim() && (
              <p className="mt-0.5 whitespace-pre-line">{c.description.trim()}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
