import { Check, Layers } from 'lucide-react';
import { RESUME_STYLE_PRESETS } from '../../data/resumeStylePresets';

/**
 * Pure B&W style preset cards. Applying a preset updates typography/spacing/rules
 * without modifying `selectedTemplateId` or stored user content.
 */
export default function StylePresetSelector({ activePresetId, onSelectPreset }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 text-xs text-[#6B5B45] bg-[#FFF8E7] border border-[#C9A86A]/70 rounded-sm p-3">
        <Layers className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Style presets adjust black-and-white typography, margins, spacing, and dividers
          without changing your selected resume template or section content.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {RESUME_STYLE_PRESETS.map((preset) => {
          const isSelected = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              aria-pressed={isSelected}
              className={`ui-panel-card text-left p-3.5 rounded-sm border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#8B0000] ${
                isSelected
                  ? 'border-[#8B0000] bg-[#E8D5A8]/65 shadow-sm'
                  : 'border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-semibold text-sm text-[#1A1A1A]">
                  {preset.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-semibold ${
                    isSelected
                      ? 'bg-[#8B0000] text-[#FFF8E7]'
                      : 'bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A]'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                  <span>{preset.badge}</span>
                </span>
              </div>
              <p className="text-xs text-[#6B5B45] leading-relaxed">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
