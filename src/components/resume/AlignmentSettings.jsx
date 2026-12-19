import { AlignLeft, AlignCenter, AlignJustify, Info } from 'lucide-react';

function SegmentedOption({ label, active, disabled, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-sm border transition-colors ${
        disabled
          ? 'opacity-50 cursor-not-allowed bg-[#E8D5A8]/40 border-[#C9A86A]/60 text-[#6B5B45]'
          : active
            ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000] cursor-pointer'
            : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/50 cursor-pointer'
      }`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{label}</span>
    </button>
  );
}

/**
 * Alignment controls for Resume Header, Section Headings, and Body text.
 * Disables structural header alignment on Modern Two-Column while explaining why.
 */
export default function AlignmentSettings({
  layout,
  supportsAlignmentOverrides,
  onUpdateLayout,
}) {
  return (
    <div className="space-y-4">
      {!supportsAlignmentOverrides && (
        <div className="flex items-start gap-2 p-2.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/50 text-xs text-[#1A1A1A]">
          <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Header and heading alignment remain structured in Modern Two-Column so the two-column grid stays cleanly aligned.
          </span>
        </div>
      )}

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
          Header Alignment
        </span>
        <div className="grid grid-cols-3 gap-2">
          <SegmentedOption
            label="Default"
            active={layout.headerAlignment === 'default'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headerAlignment: 'default' })}
          />
          <SegmentedOption
            label="Left"
            icon={AlignLeft}
            active={layout.headerAlignment === 'left'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headerAlignment: 'left' })}
          />
          <SegmentedOption
            label="Center"
            icon={AlignCenter}
            active={layout.headerAlignment === 'center'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headerAlignment: 'center' })}
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
          Section Heading Alignment
        </span>
        <div className="grid grid-cols-3 gap-2">
          <SegmentedOption
            label="Default"
            active={layout.headingAlignment === 'default'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headingAlignment: 'default' })}
          />
          <SegmentedOption
            label="Left"
            icon={AlignLeft}
            active={layout.headingAlignment === 'left'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headingAlignment: 'left' })}
          />
          <SegmentedOption
            label="Center"
            icon={AlignCenter}
            active={layout.headingAlignment === 'center'}
            disabled={!supportsAlignmentOverrides}
            onClick={() => onUpdateLayout({ headingAlignment: 'center' })}
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
          Body &amp; Description Text Alignment
        </span>
        <div className="grid grid-cols-3 gap-2">
          <SegmentedOption
            label="Default"
            active={layout.bodyAlignment === 'default'}
            onClick={() => onUpdateLayout({ bodyAlignment: 'default' })}
          />
          <SegmentedOption
            label="Left"
            icon={AlignLeft}
            active={layout.bodyAlignment === 'left'}
            onClick={() => onUpdateLayout({ bodyAlignment: 'left' })}
          />
          <SegmentedOption
            label="Justify"
            icon={AlignJustify}
            active={layout.bodyAlignment === 'justify'}
            onClick={() => onUpdateLayout({ bodyAlignment: 'justify' })}
          />
        </div>
      </div>
    </div>
  );
}
