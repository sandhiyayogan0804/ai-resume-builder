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
 * Template 3 – ATS-Oriented
 * Strictly single-column plain-text structure with standard headings,
 * no profile photo, no icons/tables/text boxes, and consistent reading order.
 */
export default function ATSOriented({ resume, compact = false }) {
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);
  const resolved = resolveResumeStyles({
    customization: resume?.customization,
    templateId: 'ats-oriented',
    personalInformation: resume?.personalInformation,
  });

  const eduNode = <RenderEducationItems resume={resume} compact={compact} resolved={resolved} />;
  const expNode = <RenderExperienceItems resume={resume} compact={compact} resolved={resolved} />;
  const skillsNode = <RenderSkillsItems resume={resume} compact={compact} />;
  const langNode = <RenderLanguagesItems resume={resume} compact={compact} />;
  const prjNode = (
    <RenderProjectsItems resume={resume} compact={compact} plainTextOnly={true} resolved={resolved} />
  );
  const certNode = (
    <RenderCertificationsItems
      resume={resume}
      compact={compact}
      plainTextOnly={true}
    />
  );

  return (
    <article
      className={`tpl-doc tpl-font-ats tpl-customizable ${compact ? 'tpl-doc--compact' : ''}`}
      style={!compact ? resolved.cssVars : { '--res-body-font': resolved.cssVars['--res-body-font'], '--res-heading-font': resolved.cssVars['--res-heading-font'] }}
      aria-label="ATS-Oriented Resume"
    >
      {/* Plain-text header without profile photo */}
      <header
        className="pb-2.5 border-b border-black tpl-custom-header"
        style={!compact ? { textAlign: resolved.html.headerAlignment } : undefined}
      >
        <h2 className={`font-bold ${compact ? 'text-sm' : 'tpl-custom-name'}`}>
          {pi.fullName || 'Your Name'}
        </h2>
        {pi.professionalTitle && (
          <p className={compact ? 'text-[10px]' : 'text-xs font-medium mt-0.5'}>
            {pi.professionalTitle}
          </p>
        )}
        {pi.contactParts.length > 0 && (
          <p className={compact ? 'text-[9px] mt-1' : 'text-[11px] mt-1'}>
            {pi.contactParts.join(' | ')}
          </p>
        )}
        {pi.links.length > 0 && (
          <p className={compact ? 'text-[8.5px] mt-0.5' : 'text-[10.5px] mt-0.5'}>
            {pi.links.map((l) => `${l.label}: ${l.url}`).join(' | ')}
          </p>
        )}
      </header>

      {intro && (
        <ResumeSectionBlock heading={intro.heading} compact={compact} resolved={resolved}>
          <p className={compact ? 'text-[9.5px]' : 'tpl-custom-body whitespace-pre-line'}>
            {intro.text}
          </p>
        </ResumeSectionBlock>
      )}

      {skillsNode && (
        <ResumeSectionBlock heading="Skills" compact={compact} resolved={resolved}>
          {skillsNode}
        </ResumeSectionBlock>
      )}

      {expNode && (
        <ResumeSectionBlock heading="Experience" compact={compact} resolved={resolved}>
          {expNode}
        </ResumeSectionBlock>
      )}

      {prjNode && (
        <ResumeSectionBlock heading="Projects" compact={compact} resolved={resolved}>
          {prjNode}
        </ResumeSectionBlock>
      )}

      {eduNode && (
        <ResumeSectionBlock heading="Education" compact={compact} resolved={resolved}>
          {eduNode}
        </ResumeSectionBlock>
      )}

      {certNode && (
        <ResumeSectionBlock heading="Certifications" compact={compact} resolved={resolved}>
          {certNode}
        </ResumeSectionBlock>
      )}

      {langNode && (
        <ResumeSectionBlock heading="Languages" compact={compact} resolved={resolved}>
          {langNode}
        </ResumeSectionBlock>
      )}
    </article>
  );
}
