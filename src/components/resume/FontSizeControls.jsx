import { CUSTOMIZATION_BOUNDS } from '../../utils/customizationValidation';

function SizeControl({
  id,
  label,
  value,
  resolvedValue,
  bounds,
  onChange,
}) {
  const displayVal = value ?? resolvedValue;
  const isInherited = value === null || value === undefined;

  return (
    <div className="p-3 rounded-sm border border-[#C9A86A]/80 bg-[#FFF8E7]">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="text-xs font-semibold text-[#1A1A1A]">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#8B0000]">
            {displayVal} pt {isInherited ? '(Default)' : ''}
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
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={bounds.step}
          value={displayVal}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-[#8B0000] cursor-pointer"
        />
        <span className="text-[11px] text-[#6B5B45] shrink-0">
          {bounds.min}–{bounds.max} pt
        </span>
      </div>
    </div>
  );
}

/**
 * Bounded typographic size controls (pt) enforcing clean hierarchy and readability.
 */
export default function FontSizeControls({
  typography,
  resolvedHtml,
  onUpdateTypography,
}) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <SizeControl
        id="custom-name-size"
        label="Applicant Name Size"
        value={typography.nameSizePt}
        resolvedValue={resolvedHtml.nameSizePt}
        bounds={CUSTOMIZATION_BOUNDS.nameSizePt}
        onChange={(val) => onUpdateTypography({ nameSizePt: val })}
      />
      <SizeControl
        id="custom-heading-size"
        label="Section Heading Size"
        value={typography.headingSizePt}
        resolvedValue={resolvedHtml.headingSizePt}
        bounds={CUSTOMIZATION_BOUNDS.headingSizePt}
        onChange={(val) => onUpdateTypography({ headingSizePt: val })}
      />
      <SizeControl
        id="custom-body-size"
        label="Body Text Size"
        value={typography.bodySizePt}
        resolvedValue={resolvedHtml.bodySizePt}
        bounds={CUSTOMIZATION_BOUNDS.bodySizePt}
        onChange={(val) => onUpdateTypography({ bodySizePt: val })}
      />
    </div>
  );
}
