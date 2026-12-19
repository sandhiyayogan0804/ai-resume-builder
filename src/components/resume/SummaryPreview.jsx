import '../../styles/resumeDocument.css';

/**
 * Pure black-on-white (#000000 on #FFFFFF) Professional Summary or Career Objective
 * resume section, positioned immediately below Personal Information.
 * Hidden when selectedIntroductionType is 'None' or when content is empty.
 */
export default function SummaryPreview({
  selectedIntroductionType,
  professionalSummary,
  careerObjective,
}) {
  if (selectedIntroductionType === 'None') return null;

  const isObjective = selectedIntroductionType === 'Career Objective';
  const rawText = isObjective ? careerObjective : professionalSummary;
  const text = typeof rawText === 'string' ? rawText.trim() : '';

  if (!text) return null;

  const heading = isObjective ? 'Career Objective' : 'Professional Summary';

  return (
    <section className="mt-4" aria-label={`${heading} Preview`}>
      <h3 className="resume-section-heading text-xs">{heading}</h3>
      <hr className="resume-rule" />
      <p className="text-[11px] leading-snug whitespace-pre-line break-words">
        {text}
      </p>
    </section>
  );
}
