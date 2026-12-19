import '../../../styles/resumeTemplates.css';
import { resolveResumeStyles } from '../../../utils/resumeStyleResolver';
import {
  extractPersonalInfo,
  extractIntroduction,
  ResumeSectionBlock,
  RenderEducationItems,
  RenderExperienceItems,
  RenderSkillsItems,
  RenderLanguagesItems,
  RenderProjectsItems,
  RenderCertificationsItems,
} from './TemplateSections';

/**
 * Template 5 – Executive Professional
 * Formal strong visual hierarchy with double-ruled header, prominent name
 * and professional title, emphasizing Summary and Work Experience.
 */
export default function ExecutiveProfessional({ resume, compact = false }) {
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);
  const resolved = resolveResumeStyles({
    customization: resume?.customization,
    templateId: 'executive-professional',
    personalInformation: resume?.personalInformation,
  });

  const eduNode = <RenderEducationItems resume={resume} compact={compact} resolved={resolved} />;
  const expNode = <RenderExperienceItems resume={resume} compact={compact} resolved={resolved} />;
  const skillsNode = <RenderSkillsItems resume={resume} compact={compact} />;
  const langNode = <RenderLanguagesItems resume={resume} compact={compact} />;
  const prjNode = <RenderProjectsItems resume={resume} compact={compact} resolved={resolved} />;
  const certNode = <RenderCertificationsItems resume={resume} compact={compact} />;

  const headingCls = compact
    ? 'text-[10px] font-bold uppercase tracking-[0.14em]'
    : 'text-xs font-bold uppercase tracking-[0.14em]';
  const headerAlign = resolved.html.headerAlignment;

  return (
    <article
      className={`tpl-doc tpl-font-serif tpl-customizable ${compact ? 'tpl-doc--compact' : ''}`}
      style={!compact ? resolved.cssVars : { '--res-body-font': resolved.cssVars['--res-body-font'], '--res-heading-font': resolved.cssVars['--res-heading-font'] }}
      aria-label="Executive Professional Resume"
    >
      <header className="pb-2 tpl-custom-header" style={!compact ? { textAlign: headerAlign } : undefined}>
        <div
          className={`flex items-end gap-4 ${
            headerAlign === 'center' ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2
              className={`font-bold tracking-tight ${
                compact ? 'text-base' : 'tpl-custom-name'
              }`}
            >
              {pi.fullName || 'Your Name'}
            </h2>
            {pi.professionalTitle && (
              <p
                className={`font-semibold uppercase tracking-wider mt-0.5 ${
                  compact ? 'text-[9.5px]' : 'text-xs'
                }`}
              >
                {pi.professionalTitle}
              </p>
            )}
          </div>
          {pi.showPhoto && (
            <img
              src={pi.profilePhoto}
              alt={`${pi.fullName || 'Applicant'} portrait`}
              className={`tpl-photo-grayscale shrink-0 object-cover ${
                compact ? 'w-10 h-12' : ''
              }`}
              style={
                !compact
                  ? {
                      width: `${resolved.html.photoPx}px`,
                      height: `${Math.round(resolved.html.photoPx * 1.2)}px`,
                      borderRadius: `${resolved.html.photoRadiusPx}px`,
                    }
                  : undefined
              }
            />
          )}
        </div>

        <hr className="tpl-rule-double" />

        {pi.contactParts.length > 0 && (
          <p className={compact ? 'text-[9px]' : 'text-[11px]'}>
            {pi.contactParts.join('  |  ')}
          </p>
        )}
        {pi.links.length > 0 && (
          <p className={compact ? 'text-[8.5px] mt-0.5' : 'text-[10.5px] mt-0.5'}>
            {pi.links.map((l) => `${l.label}: ${l.url}`).join('  |  ')}
          </p>
        )}
      </header>

      {intro && (
        <ResumeSectionBlock
          heading={intro.heading}
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          <p className={compact ? 'text-[9.5px]' : 'tpl-custom-body whitespace-pre-line'}>
            {intro.text}
          </p>
        </ResumeSectionBlock>
      )}

      {expNode && (
        <ResumeSectionBlock
          heading="Professional Experience"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {expNode}
        </ResumeSectionBlock>
      )}

      {skillsNode && (
        <ResumeSectionBlock
          heading="Core Competencies & Skills"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {skillsNode}
        </ResumeSectionBlock>
      )}

      {eduNode && (
        <ResumeSectionBlock
          heading="Education"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {eduNode}
        </ResumeSectionBlock>
      )}

      {prjNode && (
        <ResumeSectionBlock
          heading="Key Projects"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {prjNode}
        </ResumeSectionBlock>
      )}

      {certNode && (
        <ResumeSectionBlock
          heading="Certifications"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {certNode}
        </ResumeSectionBlock>
      )}

      {langNode && (
        <ResumeSectionBlock
          heading="Languages"
          headingClass={headingCls}
          compact={compact}
          resolved={resolved}
        >
          {langNode}
        </ResumeSectionBlock>
      )}
    </article>
  );
}
