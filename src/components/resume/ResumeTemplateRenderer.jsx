import { getTemplateById } from '../../data/resumeTemplates';

/**
 * Centralized resume template renderer.
 * Resolves the requested template ID (falling back safely to Classic Professional)
 * and renders actual resume data without mutating stored content.
 */
export default function ResumeTemplateRenderer({
  resume,
  templateId,
  compact = false,
}) {
  const templateDef = getTemplateById(templateId);
  const TemplateComponent = templateDef.component;
  return <TemplateComponent resume={resume} compact={compact} />;
}
