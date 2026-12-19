import '../../styles/resumeDocument.css';

/**
 * Pure black-on-white (#000000 on #FFFFFF) Languages preview section.
 * Hidden when Skills module is skipped or when no languages have been added.
 */
export default function LanguagesPreview({ languages, isSkipped }) {
  if (isSkipped) return null;

  const list = Array.isArray(languages)
    ? languages.filter((item) => (item?.name || '').trim().length > 0)
    : [];

  if (list.length === 0) return null;

  return (
    <section className="mt-4" aria-label="Languages Preview">
      <h3 className="resume-section-heading text-xs">Languages</h3>
      <hr className="resume-rule" />

      <div className="space-y-0.5 text-[11px] leading-snug">
        {list.map((lang) => {
          const name = lang.name.trim();
          const hasProf =
            lang.proficiency && lang.proficiency !== 'Not Specified';
          return (
            <p key={lang.id} className="break-words">
              {hasProf ? `${name} – ${lang.proficiency}` : name}
            </p>
          );
        })}
      </div>
    </section>
  );
}
