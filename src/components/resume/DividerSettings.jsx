const DIVIDER_OPTIONS = [
  { id: 'default', label: 'Template Default' },
  { id: 'solid', label: 'Solid Black Rule' },
  { id: 'thin', label: 'Subtle Hairline' },
  { id: 'double', label: 'Double Line' },
  { id: 'dashed', label: 'Dashed Line' },
  { id: 'none', label: 'Minimal / No Divider' },
];

/**
 * Pure black (#000000) section divider style & thickness selector.
 */
export default function DividerSettings({
  dividerStyle,
  dividerThicknessPx,
  resolvedHtml,
  onUpdateElements,
}) {
  const effectiveStyle =
    dividerStyle === 'default' ? resolvedHtml.dividerStyle : dividerStyle;
  const supportsThickness =
    effectiveStyle === 'solid' ||
    effectiveStyle === 'dashed' ||
    effectiveStyle === 'double';

  return (
    <div className="space-y-4">
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
          Section Divider Style (Pure Black Only)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {DIVIDER_OPTIONS.map((opt) => {
            const active = dividerStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateElements({ dividerStyle: opt.id })}
                aria-pressed={active}
                className={`px-3 py-2 text-xs font-medium rounded-sm border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000]'
                    : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/45'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
          Divider Weight
        </span>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Default', val: null },
            { label: '1 px / Thin', val: 1 },
            { label: '2 px / Strong', val: 2 },
          ].map((opt) => {
            const active = dividerThicknessPx === opt.val;
            return (
              <button
                key={String(opt.val)}
                type="button"
                disabled={!supportsThickness && opt.val !== null}
                onClick={() => onUpdateElements({ dividerThicknessPx: opt.val })}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors ${
                  !supportsThickness && opt.val !== null
                    ? 'opacity-50 cursor-not-allowed bg-[#E8D5A8]/40 border-[#C9A86A]/60 text-[#6B5B45]'
                    : active
                      ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000] cursor-pointer'
                      : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/45 cursor-pointer'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
