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
 * Template 6 – Modern Two-Column
 * Pure white (#FFFFFF) background in both columns with black vertical divider.
 * Main column: Summary/Objective, Work Experience, Projects.
 * Secondary column: Skills, Languages, Education, Certifications.
 */
export default function ModernTwoColumn({ resume, compact = false }) {
  const pi = extractPersonalInfo(resume);
  const intro = extractIntroduction(resume);
  const resolved = resolveResumeStyles({
    customization: resume?.customization,
    templateId: 'modern-two-column',
    personalInformation: resume?.personalInformation,
  });

  const expNode = <RenderExperienceItems resume={resume} compact={compact} resolved={resolved} />;
  const prjNode = <RenderProjectsItems resume={resume} compact={compact} resolved={resolved} />;
  const skillsNode = <RenderSkillsItems resume={resume} compact={compact} />;
  const langNode = <RenderLanguagesItems resume={resume} compact={compact} />;
  const eduNode = <RenderEducationItems resume={resume} compact={compact} resolved={resolved} />;
  const certNode = <RenderCertificationsItems resume={resume} compact={compact} />;

  return (
    <article
      className={`tpl-doc tpl-font-sans tpl-customizable ${compact ? 'tpl-doc--compact' : ''}`}
      style={!compact ? resolved.cssVars : { '--res-body-font': resolved.cssVars['--res-body-font'], '--res-heading-font': resolved.cssVars['--res-heading-font'] }}
      aria-label="Modern Two-Column Resume"
    >
      {/* Header spanning across pure white page */}
      <header className="pb-3 mb-3 border-b-2 border-black flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2
            className={`font-bold tracking-tight uppercase ${
              compact ? 'text-sm' : 'tpl-custom-name'
            }`}
          >
            {pi.fullName || 'Your Name'}
          </h2>
          {pi.professionalTitle && (
            <p className={compact ? 'text-[10px] mt-0.5' : 'text-xs font-semibold mt-0.5'}>
              {pi.professionalTitle}
            </p>
          )}
          {pi.contactParts.length > 0 && (
            <p className={compact ? 'text-[9px] mt-1' : 'text-[10.5px] mt-1.5'}>
              {pi.contactParts.join('  |  ')}
            </p>
          )}
          {pi.links.length > 0 && (
            <p className={compact ? 'text-[8.5px] mt-0.5' : 'text-[10px] mt-0.5'}>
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
      </header>

      {/* Two-column pure white content grid */}
      <div className="tpl-two-col-grid">
        {/* Main Column */}
        <div className="min-w-0">
          {intro && (
            <ResumeSectionBlock
              heading={intro.heading}
              ruleClass="tpl-rule-thin"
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
              heading="Work Experience"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {expNode}
            </ResumeSectionBlock>
          )}

          {prjNode && (
            <ResumeSectionBlock
              heading="Projects"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {prjNode}
            </ResumeSectionBlock>
          )}
        </div>

        {/* Secondary Column (Pure White + 1px Black Left Border) */}
        <div className="tpl-two-col-secondary min-w-0">
          {skillsNode && (
            <ResumeSectionBlock
              heading="Skills"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {skillsNode}
            </ResumeSectionBlock>
          )}

          {eduNode && (
            <ResumeSectionBlock
              heading="Education"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {eduNode}
            </ResumeSectionBlock>
          )}

          {certNode && (
            <ResumeSectionBlock
              heading="Certifications"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {certNode}
            </ResumeSectionBlock>
          )}

          {langNode && (
            <ResumeSectionBlock
              heading="Languages"
              ruleClass="tpl-rule-thin"
              compact={compact}
              resolved={resolved}
            >
              {langNode}
            </ResumeSectionBlock>
          )}
        </div>
      </div>
    </article>
  );
}
