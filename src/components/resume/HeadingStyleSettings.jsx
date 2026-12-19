/**
 * Controls section heading capitalization and weight without mutating user-entered data text.
 */
export default function HeadingStyleSettings({
  headingCase,
  headingWeight,
  onUpdateTypography,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label
          htmlFor="custom-heading-case"
          className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5"
        >
          Section Heading Case
        </label>
        <select
          id="custom-heading-case"
          value={headingCase}
          onChange={(e) => onUpdateTypography({ headingCase: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
        >
          <option value="default">Template Default</option>
          <option value="uppercase">UPPERCASE (e.g., WORK EXPERIENCE)</option>
          <option value="titlecase">Title Case (e.g., Work Experience)</option>
        </select>
        <p className="mt-1 text-[11px] text-[#6B5B45]">
          Applies strictly to section headers; your skill and job terms stay untouched.
        </p>
      </div>

      <div>
        <label
          htmlFor="custom-heading-weight"
          className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5"
        >
          Section Heading Weight
        </label>
        <select
          id="custom-heading-weight"
          value={headingWeight}
          onChange={(e) => onUpdateTypography({ headingWeight: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
        >
          <option value="default">Template Default</option>
          <option value="bold">Bold (700 — HTML &amp; PDF)</option>
          <option value="normal">Regular (400 — HTML &amp; PDF)</option>
        </select>
        <p className="mt-1 text-[11px] text-[#6B5B45]">
          Built-in PDF fonts support Regular and Bold cleanly without synthetic weight artifacts.
        </p>
      </div>
    </div>
  );
}
