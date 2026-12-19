import { CUSTOMIZATION_BOUNDS } from '../../utils/customizationValidation';

const MARGIN_PRESETS = [
  { id: 'default', label: 'Template Default', dims: null },
  { id: 'compact', label: 'Compact (12mm)', dims: { top: 12, right: 12, bottom: 12, left: 12 } },
  { id: 'standard', label: 'Standard (16mm)', dims: { top: 16, right: 16, bottom: 16, left: 16 } },
  { id: 'wide', label: 'Spacious (20mm)', dims: { top: 20, right: 20, bottom: 20, left: 20 } },
];

/**
 * Bounded A4 page margin controls (10mm–25mm) keeping printable content width >= 120mm.
 */
export default function PageMarginSettings({
  marginsMm,
  resolvedHtml,
  pageContentWidthMm,
  onUpdateMargins,
}) {
  const active = resolvedHtml.marginsMm;

  const handlePresetClick = (preset) => {
    if (!preset.dims) {
      onUpdateMargins({
        preset: 'default',
        top: null,
        right: null,
        bottom: null,
        left: null,
      });
    } else {
      onUpdateMargins({
        preset: preset.id,
        ...preset.dims,
      });
    }
  };

  const renderEdge = (key, label) => (
    <div key={key} className="p-2.5 rounded-sm border border-[#C9A86A]/70 bg-[#FFF8E7]">
      <div className="flex items-center justify-between text-xs mb-1">
        <label htmlFor={`margin-${key}`} className="font-semibold text-[#1A1A1A]">
          {label}
        </label>
        <span className="font-semibold text-[#8B0000]">
          {active[key]} mm {marginsMm[key] === null ? '(Default)' : ''}
        </span>
      </div>
      <input
        id={`margin-${key}`}
        type="range"
        min={CUSTOMIZATION_BOUNDS.marginMm.min}
        max={CUSTOMIZATION_BOUNDS.marginMm.max}
        step={CUSTOMIZATION_BOUNDS.marginMm.step}
        value={active[key]}
        onChange={(e) =>
          onUpdateMargins({
            preset: 'custom',
            [key]: Number(e.target.value),
          })
        }
        className="w-full accent-[#8B0000] cursor-pointer"
      />
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {MARGIN_PRESETS.map((preset) => {
          const isSelected = marginsMm.preset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
              aria-pressed={isSelected}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000]'
                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/45'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {renderEdge('top', 'Top Margin')}
        {renderEdge('bottom', 'Bottom Margin')}
        {renderEdge('left', 'Left Margin')}
        {renderEdge('right', 'Right Margin')}
      </div>

      <p className="text-[11px] text-[#6B5B45]">
        Bounded between 10mm and 25mm per edge. Printable A4 content width:{' '}
        <strong className="text-[#1A1A1A]">{pageContentWidthMm}mm</strong> (minimum 120mm enforced).
      </p>
    </div>
  );
}
