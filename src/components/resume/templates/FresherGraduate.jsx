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
 * Template 4 – Fresher / Graduate
 * Single-column layout emphasizing Education, Skills, Projects, and Certifications.
 * Preserves valid Work Experience below if provided, or hides it when empty/skipped.
 */
export default function FresherGraduate({ resume, compact = false }) {
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);
  const resolved = resolveResumeStyles({
    customization: resume?.customization,
    templateId: 'fresher-graduate',
    personalInformation: resume?.personalInformation,
  });

  const eduNode = <RenderEducationItems resume={resume} compact={compact} resolved={resolved} />;
  const skillsNode = <RenderSkillsItems resume={resume} compact={compact} />;
  const prjNode = <RenderProjectsItems resume={resume} compact={compact} resolved={resolved} />;
  const certNode = <RenderCertificationsItems resume={resume} compact={compact} />;
  const expNode = <RenderExperienceItems resume={resume} compact={compact} resolved={resolved} />;
  const langNode = <RenderLanguagesItems resume={resume} compact={compact} />;
  const headerAlign = resolved.html.headerAlignment;

  return (
    <article
      className={`tpl-doc tpl-font-sans tpl-customizable ${compact ? 'tpl-doc--compact' : ''}`}
      style={!compact ? resolved.cssVars : { '--res-body-font': resolved.cssVars['--res-body-font'], '--res-heading-font': resolved.cssVars['--res-heading-font'] }}
      aria-label="Fresher Graduate Resume"
    >
      <header
        className="pb-3 border-b-2 border-black tpl-custom-header"
        style={!compact ? { textAlign: headerAlign } : undefined}
      >
        <div
          className={`flex items-center gap-4 ${
            headerAlign === 'center' ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2
              className={`font-bold uppercase tracking-wide ${
                compact ? 'text-sm' : 'tpl-custom-name'
              }`}
            >
              {pi.fullName || 'Your Name'}
            </h2>
            {pi.professionalTitle && (
              <p className={compact ? 'text-[10px] mt-0.5' : 'text-xs font-medium mt-0.5'}>
                {pi.professionalTitle}
              </p>
            )}
            {pi.contactParts.length > 0 && (
              <p className={compact ? 'text-[9px] mt-1' : 'text-[11px] mt-1'}>
                {pi.contactParts.join('  •  ')}
              </p>
            )}
            {pi.links.length > 0 && (
              <p className={compact ? 'text-[8.5px] mt-0.5' : 'text-[10.5px] mt-0.5'}>
                {pi.links.map((l) => `${l.label}: ${l.url}`).join('  •  ')}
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

      {expNode && (
        <ResumeSectionBlock heading="Internships & Work Experience" compact={compact} resolved={resolved}>
          {expNode}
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
