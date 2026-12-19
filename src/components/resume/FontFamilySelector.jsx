import { Type, Info } from 'lucide-react';
import { RESUME_FONT_OPTIONS, RESUME_FONT_MAP } from '../../data/resumeStylePresets';

/**
 * Selects body and heading typefaces strictly from ATS-safe fonts supported
 * across browser preview and built-in PDF rendering, disclosing PDF font mapping clearly.
 */
export default function FontFamilySelector({
  bodyFontFamily,
  headingFontFamily,
  onChangeBodyFont,
  onChangeHeadingFont,
}) {
  const activeBody = RESUME_FONT_MAP[bodyFontFamily] || RESUME_FONT_OPTIONS[0];
  const activeHeading = RESUME_FONT_MAP[headingFontFamily] || RESUME_FONT_OPTIONS[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="custom-body-font"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5"
          >
            Body Font Family
          </label>
          <select
            id="custom-body-font"
            value={bodyFontFamily}
            onChange={(e) => onChangeBodyFont(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
          >
            {RESUME_FONT_OPTIONS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
                {font.category !== 'default' ? ` (${font.category})` : ''}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-[#6B5B45]">{activeBody.pdfNote}</p>
        </div>

        <div>
          <label
            htmlFor="custom-heading-font"
            className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5"
          >
            Heading Font Family
          </label>
          <select
            id="custom-heading-font"
            value={headingFontFamily}
            onChange={(e) => onChangeHeadingFont(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
          >
            {RESUME_FONT_OPTIONS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
                {font.category !== 'default' ? ` (${font.category})` : ''}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-[#6B5B45]">{activeHeading.pdfNote}</p>
        </div>
      </div>

      <div className="flex items-start gap-2 text-[11px] text-[#6B5B45] bg-[#E8D5A8]/40 border border-[#C9A86A]/70 rounded-sm px-3 py-2">
        <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Standard built-in PDF export embeds zero-network Type-1 fonts (Helvetica / Times-Roman) so text stays crisp, searchable, and portable across PDF viewers.
        </span>
      </div>
    </div>
  );
}
