import '../../styles/resumeDocument.css';

const PREVIEW_CATEGORIES = [
  { key: 'technicalSkills', label: 'Technical Skills', hasProficiency: true },
  { key: 'softSkills', label: 'Soft Skills', hasProficiency: false },
  {
    key: 'toolsAndTechnologies',
    label: 'Tools & Technologies',
    hasProficiency: true,
  },
];

function formatSkillItem(entry, showProficiency, hasProficiency) {
  const name = (entry?.name || '').trim();
  if (!name) return '';
  if (
    showProficiency &&
    hasProficiency &&
    entry.proficiency &&
    entry.proficiency !== 'Not Specified'
  ) {
    return `${name} (${entry.proficiency})`;
  }
  return name;
}

/**
 * Pure black-on-white (#000000 on #FFFFFF) Skills preview section.
 * Displays plain text comma-separated lists with bold category labels.
 * Zero colored chips, bars, stars, or icons inside the document.
 */
export default function SkillsPreview({ skills, isSkipped }) {
  if (isSkipped || !skills) return null;

  const showProficiency = Boolean(skills.showProficiency);

  const renderedRows = PREVIEW_CATEGORIES.map((cat) => {
    const rawList = Array.isArray(skills[cat.key]) ? skills[cat.key] : [];
    const formatted = rawList
      .map((item) => formatSkillItem(item, showProficiency, cat.hasProficiency))
      .filter(Boolean);
    return {
      key: cat.key,
      label: cat.label,
      text: formatted.join(', '),
    };
  }).filter((row) => row.text.length > 0);

  if (renderedRows.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Skills Preview">
      <h3 className="resume-section-heading text-xs">Skills</h3>
      <hr className="resume-rule" />

      <div className="space-y-1 text-[11px] leading-snug">
        {renderedRows.map((row) => (
          <p key={row.key} className="break-words">
            <span className="font-bold">{row.label}:</span> {row.text}
          </p>
        ))}
      </div>
    </section>
  );
}
