import { CUSTOMIZATION_BOUNDS } from '../../utils/customizationValidation';

function SpacingSlider({
  id,
  label,
  unit = 'px',
  value,
  resolvedValue,
  bounds,
  onChange,
}) {
  const activeVal = value ?? resolvedValue;
  const isInherited = value === null || value === undefined;

  return (
    <div className="p-3 rounded-sm border border-[#C9A86A]/80 bg-[#FFF8E7]">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="text-xs font-semibold text-[#1A1A1A]">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#8B0000]">
            {activeVal}
            {unit} {isInherited ? '(Default)' : ''}
          </span>
          {!isInherited && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-[11px] underline text-[#6B5B45] hover:text-[#8B0000] cursor-pointer"
            >
              Inherit
            </button>
          )}
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={bounds.step}
        value={activeVal}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#8B0000] cursor-pointer"
      />
    </div>
  );
}

/**
 * Bounded vertical rhythm and line-height controls preserving readability and overflow safety.
 */
export default function SpacingSettings({
  layout,
  resolvedHtml,
  onUpdateLayout,
}) {
  return (
    <div className="space-y-3">
      <SpacingSlider
        id="custom-line-height"
        label="Line Height Multiplier"
        unit="x"
        value={layout.lineHeight}
        resolvedValue={resolvedHtml.lineHeight}
        bounds={CUSTOMIZATION_BOUNDS.lineHeight}
        onChange={(val) => onUpdateLayout({ lineHeight: val })}
      />
      <SpacingSlider
        id="custom-section-spacing"
        label="Space Between Sections"
        unit=" px"
        value={layout.sectionSpacingPx}
        resolvedValue={resolvedHtml.sectionSpacingPx}
        bounds={CUSTOMIZATION_BOUNDS.sectionSpacingPx}
        onChange={(val) => onUpdateLayout({ sectionSpacingPx: val })}
      />
      <SpacingSlider
        id="custom-entry-spacing"
        label="Space Between Entries"
        unit=" px"
        value={layout.entrySpacingPx}
        resolvedValue={resolvedHtml.entrySpacingPx}
        bounds={CUSTOMIZATION_BOUNDS.entrySpacingPx}
        onChange={(val) => onUpdateLayout({ entrySpacingPx: val })}
      />
      <SpacingSlider
        id="custom-paragraph-spacing"
        label="Paragraph & Bullet Spacing"
        unit=" px"
        value={layout.paragraphSpacingPx}
        resolvedValue={resolvedHtml.paragraphSpacingPx}
        bounds={CUSTOMIZATION_BOUNDS.paragraphSpacingPx}
        onChange={(val) => onUpdateLayout({ paragraphSpacingPx: val })}
      />
    </div>
  );
}
