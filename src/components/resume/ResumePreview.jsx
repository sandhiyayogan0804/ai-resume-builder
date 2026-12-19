import { getTemplateById, DEFAULT_TEMPLATE_ID } from '../../data/resumeTemplates';
import ResumeTemplateRenderer from './ResumeTemplateRenderer';

/**
 * Live A4 Resume Preview container delegating rendering to the centralized
 * ResumeTemplateRenderer using the user's selected (or default) template.
 */
export default function ResumePreview({
  personalInformation,
  selectedIntroductionType,
  professionalSummary,
  careerObjective,
  education,
  educationSkipped,
  workExperience,
  workExperienceSkipped,
  skills,
  skillsSkipped,
  projects,
  projectsSkipped,
  certifications,
  certificationsSkipped,
  selectedTemplateId,
  customization,
}) {
  const activeTemplate = getTemplateById(
    selectedTemplateId || DEFAULT_TEMPLATE_ID
  );

  const resumeData = {
    personalInformation,
    selectedIntroductionType,
    professionalSummary,
    careerObjective,
    education,
    workExperience,
    skills,
    projects,
    certifications,
    customization,
    skippedSections: {
      education: educationSkipped,
      workExperience: workExperienceSkipped,
      skills: skillsSkipped,
      projects: projectsSkipped,
      certifications: certificationsSkipped,
    },
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-[210mm] flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
        <span className="text-xs uppercase tracking-widest font-semibold text-[#6B5B45]">
          Live A4 Preview &bull; {activeTemplate.name}
        </span>
        <span className="text-xs text-[#6B5B45]">Pure B&amp;W Document</span>
      </div>

      <ResumeTemplateRenderer
        resume={resumeData}
        templateId={activeTemplate.id}
        compact={false}
      />
    </div>
  );
}
