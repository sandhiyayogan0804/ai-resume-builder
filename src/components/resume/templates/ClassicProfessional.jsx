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
 * Template 1 – Classic Professional
 * Single-column traditional serif layout with center-aligned header,
 * bold uppercase headings, and crisp horizontal divider lines.
 */
export default function ClassicProfessional({ resume, compact = false }) {
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);
  const resolved = resolveResumeStyles({
    customization: resume?.customization,
    templateId: 'classic-professional',
    personalInformation: resume?.personalInformation,
  });

  const eduNode = <RenderEducationItems resume={resume} compact={compact} resolved={resolved} />;
  const expNode = <RenderExperienceItems resume={resume} compact={compact} resolved={resolved} />;
  const skillsNode = <RenderSkillsItems resume={resume} compact={compact} />;
  const langNode = <RenderLanguagesItems resume={resume} compact={compact} />;
  const prjNode = <RenderProjectsItems resume={resume} compact={compact} resolved={resolved} />;
  const certNode = <RenderCertificationsItems resume={resume} compact={compact} />;
  const headerAlign = resolved.html.headerAlignment;

  return (
    <article
      className={`tpl-doc tpl-font-serif tpl-customizable ${compact ? 'tpl-doc--compact' : ''}`}
      style={!compact ? resolved.cssVars : { '--res-body-font': resolved.cssVars['--res-body-font'], '--res-heading-font': resolved.cssVars['--res-heading-font'] }}
      aria-label="Classic Professional Resume"
    >
      <header
        className="pb-3 border-b border-black tpl-custom-header"
        style={!compact ? { textAlign: headerAlign } : undefined}
      >
        <div
          className={`flex items-center gap-4 ${
            headerAlign === 'left' ? 'justify-between' : 'justify-center'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2
              className={`font-bold uppercase tracking-wider ${
                compact ? 'text-sm' : 'tpl-custom-name'
              }`}
            >
              {pi.fullName || 'Your Name'}
            </h2>
            {pi.professionalTitle && (
              <p className={compact ? 'text-[10px] mt-0.5' : 'text-xs mt-1 font-medium'}>
                {pi.professionalTitle}
              </p>
            )}
            {pi.contactParts.length > 0 && (
              <p className={compact ? 'text-[9px] mt-1' : 'text-[11px] mt-1.5'}>
                {pi.contactParts.join('  |  ')}
              </p>
            )}
            {pi.links.length > 0 && (
              <p className={compact ? 'text-[8.5px] mt-0.5' : 'text-[10.5px] mt-1'}>
                {pi.links.map((l) => `${l.label}: ${l.url}`).join('  |  ')}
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
      </header>

      {intro && (
        <ResumeSectionBlock heading={intro.heading} compact={compact} resolved={resolved}>
          <p className={compact ? 'text-[9.5px]' : 'tpl-custom-body whitespace-pre-line'}>
            {intro.text}
          </p>
        </ResumeSectionBlock>
      )}

      {expNode && (
        <ResumeSectionBlock heading="Work Experience" compact={compact} resolved={resolved}>
          {expNode}
        </ResumeSectionBlock>
      )}

      {eduNode && (
        <ResumeSectionBlock heading="Education" compact={compact} resolved={resolved}>
          {eduNode}
        </ResumeSectionBlock>
      )}

      {skillsNode && (
        <ResumeSectionBlock heading="Skills" compact={compact} resolved={resolved}>
          {skillsNode}
        </ResumeSectionBlock>
      )}

      {langNode && (
        <ResumeSectionBlock heading="Languages" compact={compact} resolved={resolved}>
          {langNode}
        </ResumeSectionBlock>
      )}

      {prjNode && (
        <ResumeSectionBlock heading="Projects" compact={compact} resolved={resolved}>
          {prjNode}
        </ResumeSectionBlock>
      )}

      {certNode && (
        <ResumeSectionBlock heading="Certifications" compact={compact} resolved={resolved}>
          {certNode}
        </ResumeSectionBlock>
      )}
    </article>
  );
}
