import { formatYearMonthLabel } from '../../../utils/validation';
import { splitTextIntoChunks } from '../../../utils/paginationUtils';
import { getTemplateById } from '../../../data/resumeTemplates';
import {
  resolveResumeStyles,
  formatSectionHeadingLabel,
  getBulletMarker,
} from '../../../utils/resumeStyleResolver';
import {
  extractPersonalInfo,
  extractIntroduction,
  renderLinkText,
  formatEducationGrade,
  ResumeSectionDivider,
  ResumeBulletList,
} from './TemplateSections';

const TEMPLATE_SPECS = {
  'classic-professional': {
    supportsPagination: true,
    fontClass: 'tpl-font-serif',
    ruleClass: 'tpl-rule-solid',
    headingClass: 'text-xs font-bold uppercase tracking-wider',
    headerVariant: 'centered',
    plainTextOnly: false,
    hidePhoto: false,
    sectionHeadings: {
      workExperience: 'Work Experience',
      education: 'Education',
      skills: 'Skills',
      languages: 'Languages',
      projects: 'Projects',
      certifications: 'Certifications',
    },
  },
  'modern-minimal': {
    supportsPagination: true,
    fontClass: 'tpl-font-sans',
    ruleClass: 'tpl-rule-thin',
    headingClass: 'text-[11px] font-semibold tracking-widest uppercase',
    headerVariant: 'left-minimal',
    plainTextOnly: false,
    hidePhoto: false,
    sectionHeadings: {
      workExperience: 'Work Experience',
      education: 'Education',
      skills: 'Skills',
      languages: 'Languages',
      projects: 'Projects',
      certifications: 'Certifications',
    },
  },
  'ats-oriented': {
    supportsPagination: true,
    fontClass: 'tpl-font-ats',
    ruleClass: 'tpl-rule-solid',
    headingClass: 'text-xs font-bold uppercase tracking-wider',
    headerVariant: 'ats-plain',
    plainTextOnly: true,
    hidePhoto: true,
    sectionHeadings: {
      workExperience: 'Experience',
      education: 'Education',
      skills: 'Skills',
      languages: 'Languages',
      projects: 'Projects',
      certifications: 'Certifications',
    },
  },
  'fresher-graduate': {
    supportsPagination: true,
    fontClass: 'tpl-font-sans',
    ruleClass: 'tpl-rule-solid',
    headingClass: 'text-xs font-bold uppercase tracking-wider',
    headerVariant: 'centered-double',
    plainTextOnly: false,
    hidePhoto: false,
    sectionHeadings: {
      workExperience: 'Internships & Work Experience',
      education: 'Education',
      skills: 'Skills',
      languages: 'Languages',
      projects: 'Projects',
      certifications: 'Certifications',
    },
  },
  'executive-professional': {
    supportsPagination: true,
    fontClass: 'tpl-font-serif',
    ruleClass: 'tpl-rule-solid',
    headingClass: 'text-xs font-bold uppercase tracking-[0.14em]',
    headerVariant: 'executive',
    plainTextOnly: false,
    hidePhoto: false,
    sectionHeadings: {
      workExperience: 'Professional Experience',
      education: 'Education',
      skills: 'Core Competencies & Skills',
      languages: 'Languages',
      projects: 'Key Projects',
      certifications: 'Certifications',
    },
  },
  'modern-two-column': {
    supportsPagination: false,
    fontClass: 'tpl-font-sans',
    ruleClass: 'tpl-rule-thin',
    headingClass: 'text-xs font-bold uppercase tracking-wider',
    headerVariant: 'two-col',
    plainTextOnly: false,
    hidePhoto: false,
    sectionHeadings: {},
  },
};

export function getSingleColumnTemplateSpec(templateId, customization = null) {
  const tplDef = getTemplateById(templateId);
  const spec = TEMPLATE_SPECS[tplDef.id] || TEMPLATE_SPECS['classic-professional'];
  const resolved = resolveResumeStyles({
    customization,
    templateId: tplDef.id,
  });
  return {
    ...spec,
    templateId: tplDef.id,
    templateName: tplDef.name,
    sectionOrder: tplDef.sectionOrder,
    resolved,
    cssVars: resolved.cssVars,
    pageContentHeightPx: resolved.pageContentHeightPx,
  };
}

/**
 * Builds ordered, atomic/splittable block descriptors from current resume data
 * matching the selected single-column template's section ordering, rules, and customization.
 */
export function buildPaginatedBlockDescriptors(resume, templateId) {
  const spec = getSingleColumnTemplateSpec(templateId, resume?.customization);
  const secGap = spec.resolved?.html?.sectionSpacingPx ?? 14;
  const entryGap = spec.resolved?.html?.entrySpacingPx ?? 10;
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);

  const blocks = [
    {
      id: 'header',
      kind: 'header',
      sectionKey: 'personalInformation',
      isSectionStart: false,
      gapBeforePx: 0,
      payload: pi,
    },
  ];

  for (const sectionKey of spec.sectionOrder) {
    if (sectionKey === 'personalInformation') continue;

    if (sectionKey === 'introduction') {
      if (!intro) continue;
      const chunks = splitTextIntoChunks(intro.text, 420);
      blocks.push({
        id: 'intro_0',
        kind: 'introduction',
        sectionKey: 'introduction',
        sectionHeading: intro.heading,
        isSectionStart: true,
        gapBeforePx: secGap,
        payload: { text: intro.text },
        subPartsDescriptor: chunks.map((chunk, idx) => ({
          id: `intro_chunk_${idx}`,
          data: { type: 'text', text: chunk },
        })),
      });
      continue;
    }

    if (sectionKey === 'education') {
      if (resume?.skippedSections?.education) continue;
      const items = (Array.isArray(resume?.education) ? resume.education : []).filter(
        (e) =>
          e &&
          ((e.institutionName || '').trim() ||
            (e.qualification || '').trim() ||
            (e.customQualification || '').trim() ||
            (e.fieldOfStudy || '').trim())
      );
      items.forEach((entry, idx) => {
        const achChunks = splitTextIntoChunks(entry.achievements, 360);
        blocks.push({
          id: `edu_${entry.id || idx}`,
          kind: 'education',
          sectionKey: 'education',
          sectionHeading: spec.sectionHeadings.education || 'Education',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? secGap : entryGap,
          payload: entry,
          subPartsDescriptor:
            achChunks.length > 1
              ? achChunks.map((c, ci) => ({
                  id: `edu_ach_${ci}`,
                  data: { type: 'text', text: c },
                }))
              : null,
        });
      });
      continue;
    }

    if (sectionKey === 'workExperience') {
      if (resume?.skippedSections?.workExperience) continue;
      const items = (
        Array.isArray(resume?.workExperience) ? resume.workExperience : []
      ).filter(
        (w) =>
          w &&
          ((w.companyName || '').trim() ||
            (w.jobTitle || '').trim() ||
            (w.responsibilities || []).some((r) => r?.trim()) ||
            (w.achievements || []).some((a) => a?.trim()))
      );
      items.forEach((entry, idx) => {
        const bullets = [
          ...(entry.responsibilities || []),
          ...(entry.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        const subParts = [
          ...bullets.map((b, bi) => ({
            id: `exp_b_${bi}`,
            data: { type: 'bullet', text: b },
          })),
          ...(entry.technologies?.trim()
            ? [
                {
                  id: 'exp_tech',
                  data: { type: 'technologies', text: entry.technologies.trim() },
                },
              ]
            : []),
        ];

        blocks.push({
          id: `exp_${entry.id || idx}`,
          kind: 'workExperience',
          sectionKey: 'workExperience',
          sectionHeading:
            spec.sectionHeadings.workExperience || 'Work Experience',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? 14 : 10,
          payload: entry,
          subPartsDescriptor: subParts.length > 1 ? subParts : null,
        });
      });
      continue;
    }

    if (sectionKey === 'skills') {
      if (resume?.skippedSections?.skills) continue;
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

      rows.forEach((row, idx) => {
        const textChunks = splitTextIntoChunks(row.text, 450);
        blocks.push({
          id: `skill_${row.key}`,
          kind: 'skillRow',
          sectionKey: 'skills',
          sectionHeading: spec.sectionHeadings.skills || 'Skills',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? 14 : 4,
          payload: row,
          subPartsDescriptor:
            textChunks.length > 1
              ? textChunks.map((t, ti) => ({
                  id: `sk_${row.key}_${ti}`,
                  data: { type: 'text', text: t },
                }))
              : null,
        });
      });
      continue;
    }

    if (sectionKey === 'languages') {
      if (resume?.skippedSections?.skills) continue;
      const list = Array.isArray(resume?.skills?.languages)
        ? resume.skills.languages.filter((l) => l?.name?.trim())
        : [];
      list.forEach((l, idx) => {
        blocks.push({
          id: `lang_${l.id || idx}`,
          kind: 'language',
          sectionKey: 'languages',
          sectionHeading: spec.sectionHeadings.languages || 'Languages',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? 14 : 3,
          payload: l,
          subPartsDescriptor: null,
        });
      });
      continue;
    }

    if (sectionKey === 'projects') {
      if (resume?.skippedSections?.projects) continue;
      const items = (Array.isArray(resume?.projects) ? resume.projects : []).filter(
        (p) =>
          p &&
          ((p.title || '').trim() ||
            (p.description || '').trim() ||
            (p.technologies || []).length > 0)
      );
      items.forEach((p, idx) => {
        const descChunks = splitTextIntoChunks(p.description, 380);
        const bullets = [
          ...(p.keyFeatures || []),
          ...(p.contributions || []),
          ...(p.achievements || []),
        ]
          .map((b) => (typeof b === 'string' ? b.trim() : ''))
          .filter(Boolean);

        const subParts = [
          ...descChunks.map((c, ci) => ({
            id: `prj_desc_${ci}`,
            data: { type: 'text', text: c },
          })),
          ...bullets.map((b, bi) => ({
            id: `prj_b_${bi}`,
            data: { type: 'bullet', text: b },
          })),
          ...(p.githubUrl?.trim()
            ? [{ id: 'prj_gh', data: { type: 'link', label: 'GitHub', url: p.githubUrl.trim() } }]
            : []),
          ...(p.liveUrl?.trim()
            ? [{ id: 'prj_live', data: { type: 'link', label: 'Live URL', url: p.liveUrl.trim() } }]
            : []),
        ];

        blocks.push({
          id: `prj_${p.id || idx}`,
          kind: 'project',
          sectionKey: 'projects',
          sectionHeading: spec.sectionHeadings.projects || 'Projects',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? 14 : 12,
          payload: p,
          subPartsDescriptor: subParts.length > 1 ? subParts : null,
        });
      });
      continue;
    }

    if (sectionKey === 'certifications') {
      if (resume?.skippedSections?.certifications) continue;
      const items = (
        Array.isArray(resume?.certifications) ? resume.certifications : []
      ).filter(
        (c) => c && ((c.name || '').trim() || (c.issuingOrganization || '').trim())
      );
      items.forEach((c, idx) => {
        const descChunks = splitTextIntoChunks(c.description, 380);
        blocks.push({
          id: `cert_${c.id || idx}`,
          kind: 'certification',
          sectionKey: 'certifications',
          sectionHeading:
            spec.sectionHeadings.certifications || 'Certifications',
          isSectionStart: idx === 0,
          gapBeforePx: idx === 0 ? 14 : 10,
          payload: c,
          subPartsDescriptor:
            descChunks.length > 1
              ? descChunks.map((t, ti) => ({
                  id: `cert_d_${ti}`,
                  data: { type: 'text', text: t },
                }))
              : null,
        });
      });
    }
  }

  return { spec, blocks };
}

function SectionHeading({ heading, spec, headingRefAttr }) {
  const resolved = spec.resolved;
  const headingCase = resolved?.html?.headingCase || 'uppercase';
  const dividerStyle = resolved?.html?.dividerStyle;
  const dividerThicknessPx = resolved?.html?.dividerThicknessPx || 1;
  return (
    <div {...headingRefAttr}>
      <h3 className={`${spec.headingClass} tpl-custom-heading`}>
        {formatSectionHeadingLabel(heading, headingCase)}
      </h3>
      {dividerStyle ? (
        <ResumeSectionDivider
          dividerStyle={dividerStyle}
          dividerThicknessPx={dividerThicknessPx}
          fallbackRuleClass={spec.ruleClass}
        />
      ) : (
        spec.ruleClass && <hr className={spec.ruleClass} />
      )}
    </div>
  );
}

function RenderTemplateHeader({ pi, spec }) {
  const htmlStyles = spec.resolved?.html || {};
  const headerAlign = htmlStyles.headerAlignment || 'left';
  const photoW = htmlStyles.photoPx || 64;
  const photoH = Math.round(photoW * 1.2);
  const photoRadius = htmlStyles.photoRadiusPx ?? 0;

  if (spec.headerVariant === 'ats-plain') {
    return (
      <header className="pb-2.5 border-b border-black tpl-custom-header" style={{ textAlign: headerAlign }}>
        <h2 className="font-bold tpl-custom-name">{pi.fullName || 'Your Name'}</h2>
        {pi.professionalTitle && (
          <p className="text-xs font-medium mt-0.5">{pi.professionalTitle}</p>
        )}
        {pi.contactParts.length > 0 && (
          <p className="text-[11px] mt-1">{pi.contactParts.join(' | ')}</p>
        )}
        {pi.links.length > 0 && (
          <p className="text-[10.5px] mt-0.5">
            {pi.links.map((l) => `${l.label}: ${l.url}`).join(' | ')}
          </p>
        )}
      </header>
    );
  }

  if (spec.headerVariant === 'executive') {
    return (
      <header className="pb-2 tpl-custom-header" style={{ textAlign: headerAlign }}>
        <div
          className={`flex items-end gap-4 ${
            headerAlign === 'center' ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2 className="font-bold tracking-tight tpl-custom-name">
              {pi.fullName || 'Your Name'}
            </h2>
            {pi.professionalTitle && (
              <p className="text-xs font-semibold uppercase tracking-wider mt-0.5">
                {pi.professionalTitle}
              </p>
            )}
          </div>
          {!spec.hidePhoto && pi.showPhoto && (
            <img
              src={pi.profilePhoto}
              alt={`${pi.fullName || 'Applicant'} portrait`}
              className="tpl-photo-grayscale shrink-0 object-cover"
              style={{
                width: `${photoW}px`,
                height: `${photoH}px`,
                borderRadius: `${photoRadius}px`,
              }}
            />
          )}
        </div>
        <hr className="tpl-rule-double" />
        {pi.contactParts.length > 0 && (
          <p className="text-[11px]">{pi.contactParts.join('  |  ')}</p>
        )}
        {pi.links.length > 0 && (
          <p className="text-[10.5px] mt-0.5">
            {pi.links.map((l) => `${l.label}: ${l.url}`).join('  |  ')}
          </p>
        )}
      </header>
    );
  }

  if (spec.headerVariant === 'left-minimal') {
    return (
      <header
        className="pb-3 border-b border-black/50 flex items-start justify-between gap-4 tpl-custom-header"
        style={{ textAlign: headerAlign }}
      >
        <div className="min-w-0 flex-1">
          <h2 className="font-bold tracking-tight tpl-custom-name">
            {pi.fullName || 'Your Name'}
          </h2>
          {pi.professionalTitle && (
            <p className="text-sm font-medium mt-0.5">{pi.professionalTitle}</p>
          )}
          {pi.contactParts.length > 0 && (
            <p className="text-[11px] mt-2">{pi.contactParts.join('  •  ')}</p>
          )}
          {pi.links.length > 0 && (
            <p className="text-[10.5px] mt-0.5">
              {pi.links.map((l) => `${l.label}: ${l.url}`).join('  •  ')}
            </p>
          )}
        </div>
        {!spec.hidePhoto && pi.showPhoto && (
          <img
            src={pi.profilePhoto}
            alt={`${pi.fullName || 'Applicant'} portrait`}
            className="tpl-photo-grayscale shrink-0 object-cover"
            style={{
              width: `${photoW}px`,
              height: `${photoH}px`,
              borderRadius: `${photoRadius}px`,
            }}
          />
        )}
      </header>
    );
  }

  const isDouble = spec.headerVariant === 'centered-double';
  const sep = isDouble ? '  •  ' : '  |  ';

  return (
    <header
      className={`pb-3 tpl-custom-header ${
        isDouble ? 'border-b-2 border-black' : 'border-b border-black'
      }`}
      style={{ textAlign: headerAlign }}
    >
      <div
        className={`flex items-center gap-4 ${
          headerAlign === 'center' ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="min-w-0 flex-1">
          <h2
            className={`font-bold uppercase tpl-custom-name ${
              isDouble ? 'tracking-wide' : 'tracking-wider'
            }`}
          >
            {pi.fullName || 'Your Name'}
          </h2>
          {pi.professionalTitle && (
            <p className="text-xs mt-1 font-medium">{pi.professionalTitle}</p>
          )}
          {pi.contactParts.length > 0 && (
            <p className="text-[11px] mt-1.5">{pi.contactParts.join(sep)}</p>
          )}
          {pi.links.length > 0 && (
            <p className="text-[10.5px] mt-1">
              {pi.links.map((l) => `${l.label}: ${l.url}`).join(sep)}
            </p>
          )}
        </div>
        {!spec.hidePhoto && pi.showPhoto && (
          <img
            src={pi.profilePhoto}
            alt={`${pi.fullName || 'Applicant'} portrait`}
            className="tpl-photo-grayscale shrink-0 object-cover"
            style={{
              width: `${photoW}px`,
              height: `${photoH}px`,
              borderRadius: `${photoRadius}px`,
            }}
          />
        )}
      </div>
    </header>
  );
}

/**
 * Renders a single measured/paginated resume block (full entry or sliced sub-part)
 * cleanly in #FFFFFF/#000000 with optional DOM hooks for off-screen measurement.
 */
export function TemplateBlockNode({
  block,
  spec,
  showSectionHeading,
  partSlice = null,
  showEntryHeader = true,
  isContinuation = false,
  measuring = false,
}) {
  const bulletStyle = spec.resolved?.html?.bulletStyle || 'disc';
  const renderEntryBody = () => {
    if (block.kind === 'header') {
      return <RenderTemplateHeader pi={block.payload} spec={spec} />;
    }

    if (block.kind === 'introduction') {
      if (partSlice) {
        return (
          <div className="tpl-custom-body space-y-1.5">
            {partSlice.items.map((it, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {it.text}
              </p>
            ))}
          </div>
        );
      }
      return (
        <p className="text-[11px] whitespace-pre-line">{block.payload.text}</p>
      );
    }

    if (block.kind === 'education') {
      const entry = block.payload;
      const qual =
        entry.qualification === 'Other'
          ? (entry.customQualification || '').trim()
          : (entry.qualification || '').trim();
      const field = (entry.fieldOfStudy || '').trim();
      const qualHeading = qual && field ? `${qual} in ${field}` : qual || field;
      const start = (entry.startYear || '').trim();
      let duration = '';
      if (entry.currentlyStudying) {
        const exp = (entry.expectedGraduationYear || '').trim();
        const endLabel = exp ? `Expected ${exp}` : 'Present';
        duration = start ? `${start} – ${endLabel}` : endLabel;
      } else {
        const end = (entry.endYear || '').trim();
        duration = start && end ? `${start} – ${end}` : start || end;
      }
      const instLine = [
        entry.institutionName?.trim(),
        entry.universityOrBoard?.trim(),
        entry.location?.trim(),
      ]
        .filter(Boolean)
        .join(', ');
      const grade = formatEducationGrade(entry);

      if (partSlice) {
        return (
          <div className="text-[11px]">
            {showEntryHeader && (
              <div
                data-entry-header-for={measuring ? block.id : undefined}
              >
                <div className="flex flex-wrap justify-between items-baseline gap-x-3">
                  <span className="font-bold">
                    {qualHeading || entry.institutionName?.trim()}
                  </span>
                  {duration && (
                    <span className="font-medium shrink-0">{duration}</span>
                  )}
                </div>
                {qualHeading && instLine && <p className="mt-0.5">{instLine}</p>}
                {grade && <p className="mt-0.5">{grade}</p>}
              </div>
            )}
            <div className="mt-0.5 space-y-1">
              {partSlice.items.map((it, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {it.text}
                </p>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="text-[11px]">
          <div
            data-entry-header-for={measuring ? block.id : undefined}
          >
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">
                {qualHeading || entry.institutionName?.trim()}
              </span>
              {duration && <span className="font-medium shrink-0">{duration}</span>}
            </div>
            {qualHeading && instLine && <p className="mt-0.5">{instLine}</p>}
            {grade && <p className="mt-0.5">{grade}</p>}
          </div>
          {entry.achievements?.trim() && (
            <p className="mt-0.5 whitespace-pre-line">
              {entry.achievements.trim()}
            </p>
          )}
        </div>
      );
    }

    if (block.kind === 'workExperience') {
      const entry = block.payload;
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

      if (partSlice) {
        const sliceBullets = partSlice.items.filter((i) => i.type === 'bullet');
        const sliceTech = partSlice.items.find((i) => i.type === 'technologies');
        return (
          <div className="text-[11px]">
            {showEntryHeader ? (
              <div data-entry-header-for={measuring ? block.id : undefined}>
                <div className="flex flex-wrap justify-between items-baseline gap-x-3">
                  <span className="font-bold">
                    {heading || entry.companyName?.trim()}
                  </span>
                  {duration && (
                    <span className="font-medium shrink-0">{duration}</span>
                  )}
                </div>
                {heading && meta && <p className="mt-0.5">{meta}</p>}
              </div>
            ) : (
              isContinuation && (
                <p className="text-[10.5px] font-bold">
                  {heading || entry.companyName?.trim()} (continued)
                </p>
              )
            )}
            {sliceBullets.length > 0 && (
              <ResumeBulletList
                items={sliceBullets.map((b) => b.text)}
                bulletStyle={bulletStyle}
              />
            )}
            {sliceTech && (
              <p className="mt-0.5">
                <span className="font-bold">Technologies / Tools:</span>{' '}
                {sliceTech.text}
              </p>
            )}
          </div>
        );
      }

      const bullets = [
        ...(entry.responsibilities || []),
        ...(entry.achievements || []),
      ]
        .map((b) => (typeof b === 'string' ? b.trim() : ''))
        .filter(Boolean);

      return (
        <div className="text-[11px]">
          <div data-entry-header-for={measuring ? block.id : undefined}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">
                {heading || entry.companyName?.trim()}
              </span>
              {duration && <span className="font-medium shrink-0">{duration}</span>}
            </div>
            {heading && meta && <p className="mt-0.5">{meta}</p>}
          </div>
          {bullets.length > 0 && (
            <ResumeBulletList items={bullets} bulletStyle={bulletStyle} />
          )}
          {entry.technologies?.trim() && (
            <p className="mt-0.5">
              <span className="font-bold">Technologies / Tools:</span>{' '}
              {entry.technologies.trim()}
            </p>
          )}
        </div>
      );
    }

    if (block.kind === 'skillRow') {
      const row = block.payload;
      if (partSlice) {
        return (
          <div className="text-[11px] space-y-1">
            {partSlice.items.map((it, idx) => (
              <p key={idx}>
                {idx === 0 && showEntryHeader ? (
                  <span className="font-bold">{row.label}: </span>
                ) : null}
                {it.text}
              </p>
            ))}
          </div>
        );
      }
      return (
        <p className="text-[11px]">
          <span className="font-bold">{row.label}:</span> {row.text}
        </p>
      );
    }

    if (block.kind === 'language') {
      const l = block.payload;
      const hasProf = l.proficiency && l.proficiency !== 'Not Specified';
      return (
        <p className="text-[11px]">
          {hasProf ? `${l.name.trim()} – ${l.proficiency}` : l.name.trim()}
        </p>
      );
    }

    if (block.kind === 'project') {
      const p = block.payload;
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

      if (partSlice) {
        const textItems = partSlice.items.filter((i) => i.type === 'text');
        const bulletItems = partSlice.items.filter((i) => i.type === 'bullet');
        const linkItems = partSlice.items.filter((i) => i.type === 'link');
        return (
          <div className="text-[11px]">
            {showEntryHeader ? (
              <div data-entry-header-for={measuring ? block.id : undefined}>
                <div className="flex flex-wrap justify-between items-baseline gap-x-3">
                  <span className="font-bold">{p.title?.trim()}</span>
                  {duration && (
                    <span className="font-medium shrink-0">{duration}</span>
                  )}
                </div>
                {meta && <p className="mt-0.5">{meta}</p>}
                {techs.length > 0 && (
                  <p className="mt-0.5">
                    <span className="font-bold">Technologies:</span>{' '}
                    {techs.join(', ')}
                  </p>
                )}
              </div>
            ) : (
              isContinuation && (
                <p className="text-[10.5px] font-bold">
                  {p.title?.trim()} (continued)
                </p>
              )
            )}
            {textItems.map((it, idx) => (
              <p key={idx} className="mt-0.5 whitespace-pre-line">
                {it.text}
              </p>
            ))}
            {bulletItems.length > 0 && (
              <ResumeBulletList
                items={bulletItems.map((b) => b.text)}
                bulletStyle={bulletStyle}
              />
            )}
            {linkItems.map((lk, idx) => (
              <p key={idx} className="mt-0.5 break-all">
                <span className="font-bold">{lk.label}:</span>{' '}
                {renderLinkText(lk.url, { plainTextOnly: spec.plainTextOnly })}
              </p>
            ))}
          </div>
        );
      }

      const bullets = [
        ...(p.keyFeatures || []),
        ...(p.contributions || []),
        ...(p.achievements || []),
      ]
        .map((b) => (typeof b === 'string' ? b.trim() : ''))
        .filter(Boolean);

      return (
        <div className="text-[11px]">
          <div data-entry-header-for={measuring ? block.id : undefined}>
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
          </div>
          {p.description?.trim() && (
            <p className="mt-0.5 whitespace-pre-line">{p.description.trim()}</p>
          )}
          {bullets.length > 0 && (
            <ResumeBulletList items={bullets} bulletStyle={bulletStyle} />
          )}
          {(p.githubUrl?.trim() || p.liveUrl?.trim()) && (
            <div className="mt-0.5 space-y-0.5">
              {p.githubUrl?.trim() && (
                <p className="break-all">
                  <span className="font-bold">GitHub:</span>{' '}
                  {renderLinkText(p.githubUrl.trim(), {
                    plainTextOnly: spec.plainTextOnly,
                  })}
                </p>
              )}
              {p.liveUrl?.trim() && (
                <p className="break-all">
                  <span className="font-bold">Live URL:</span>{' '}
                  {renderLinkText(p.liveUrl.trim(), {
                    plainTextOnly: spec.plainTextOnly,
                  })}
                </p>
              )}
            </div>
          )}
        </div>
      );
    }

    if (block.kind === 'certification') {
      const c = block.payload;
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

      if (partSlice) {
        return (
          <div className="text-[11px]">
            {showEntryHeader && (
              <div data-entry-header-for={measuring ? block.id : undefined}>
                <div className="flex flex-wrap justify-between items-baseline gap-x-3">
                  <span className="font-bold">{c.name?.trim()}</span>
                  {dateText && (
                    <span className="font-medium shrink-0">{dateText}</span>
                  )}
                </div>
                {c.issuingOrganization?.trim() && (
                  <p className="mt-0.5">{c.issuingOrganization.trim()}</p>
                )}
                {c.showCredentialId && c.credentialId?.trim() && (
                  <p className="mt-0.5">
                    <span className="font-bold">Credential ID:</span>{' '}
                    {c.credentialId.trim()}
                  </p>
                )}
                {c.credentialUrl?.trim() && (
                  <p className="mt-0.5 break-all">
                    <span className="font-bold">Credential URL:</span>{' '}
                    {renderLinkText(c.credentialUrl.trim(), {
                      plainTextOnly: spec.plainTextOnly,
                    })}
                  </p>
                )}
              </div>
            )}
            <div className="mt-0.5 space-y-1">
              {partSlice.items.map((it, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {it.text}
                </p>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="text-[11px]">
          <div data-entry-header-for={measuring ? block.id : undefined}>
            <div className="flex flex-wrap justify-between items-baseline gap-x-3">
              <span className="font-bold">{c.name?.trim()}</span>
              {dateText && <span className="font-medium shrink-0">{dateText}</span>}
            </div>
            {c.issuingOrganization?.trim() && (
              <p className="mt-0.5">{c.issuingOrganization.trim()}</p>
            )}
            {c.showCredentialId && c.credentialId?.trim() && (
              <p className="mt-0.5">
                <span className="font-bold">Credential ID:</span>{' '}
                {c.credentialId.trim()}
              </p>
            )}
            {c.credentialUrl?.trim() && (
              <p className="mt-0.5 break-all">
                <span className="font-bold">Credential URL:</span>{' '}
                {renderLinkText(c.credentialUrl.trim(), {
                  plainTextOnly: spec.plainTextOnly,
                })}
              </p>
            )}
          </div>
          {c.description?.trim() && (
            <p className="mt-0.5 whitespace-pre-line">{c.description.trim()}</p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{ marginTop: block.gapBeforePx ? `${block.gapBeforePx}px` : undefined }}>
      {showSectionHeading && block.sectionHeading && (
        <SectionHeading
          heading={block.sectionHeading}
          spec={spec}
          headingRefAttr={measuring ? { 'data-heading-for': block.id } : {}}
        />
      )}
      <div data-block-id={measuring ? block.id : undefined}>
        {renderEntryBody()}
      </div>
    </div>
  );
}

/**
 * Renders off-screen sub-part probes when a block provides `subPartsDescriptor`
 * so the pagination hook can measure actual DOM line heights of every bullet/paragraph.
 */
export function MeasurementStagingTree({ blocks, spec }) {
  const bulletStyle = spec.resolved?.html?.bulletStyle || 'disc';
  return (
    <div className={spec.fontClass}>
      {blocks.map((block) => (
        <div key={block.id}>
          <TemplateBlockNode
            block={block}
            spec={spec}
            showSectionHeading={Boolean(block.isSectionStart && block.sectionHeading)}
            measuring={true}
          />
          {Array.isArray(block.subPartsDescriptor) &&
            block.subPartsDescriptor.length > 1 && (
              <div aria-hidden="true">
                {block.subPartsDescriptor.map((sp, spIdx) => (
                  <div
                    key={sp.id}
                    data-subpart-for={block.id}
                    data-subpart-id={sp.id}
                    className="tpl-custom-body"
                  >
                    {sp.data.type === 'bullet' ? (
                      <div className="tpl-custom-bullet-item">
                        <span className="tpl-custom-bullet-marker">
                          {getBulletMarker(bulletStyle, spIdx)}
                        </span>
                        <span className="tpl-custom-bullet-text">{sp.data.text}</span>
                      </div>
                    ) : sp.data.type === 'technologies' ? (
                      <p className="mt-0.5">
                        <span className="font-bold">Technologies / Tools:</span>{' '}
                        {sp.data.text}
                      </p>
                    ) : sp.data.type === 'link' ? (
                      <p className="mt-0.5 break-all">
                        <span className="font-bold">{sp.data.label}:</span>{' '}
                        {sp.data.url}
                      </p>
                    ) : (
                      <p className="whitespace-pre-line">{sp.data.text}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
        </div>
      ))}
    </div>
  );
}
