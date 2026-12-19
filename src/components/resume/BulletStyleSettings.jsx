const BULLET_OPTIONS = [
  { id: 'default', label: 'Template Default', sample: 'Inherits template' },
  { id: 'disc', label: 'Standard Bullet (•)', sample: '• Led team delivery' },
  { id: 'hyphen', label: 'Plain Hyphen (-)', sample: '- Led team delivery' },
  { id: 'numbered', label: 'Numbered (1. 2.)', sample: '1. Led team delivery' },
];

/**
 * Selects pure black list marker formatting for experience, education, and project bullets.
 */
export default function BulletStyleSettings({ bulletStyle, onUpdateElements }) {
  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A]">
        Bullet List Style
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {BULLET_OPTIONS.map((opt) => {
          const active = bulletStyle === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateElements({ bulletStyle: opt.id })}
              aria-pressed={active}
              className={`p-3 rounded-sm border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#8B0000] text-[#FFF8E7] border-[#8B0000]'
                  : 'bg-[#FFF8E7] text-[#1A1A1A] border-[#C9A86A] hover:bg-[#E8D5A8]/45'
              }`}
            >
              <div className="text-xs font-semibold">{opt.label}</div>
              <div
                className={`text-[11px] mt-0.5 ${
                  active ? 'text-[#E8D5A8]' : 'text-[#6B5B45]'
                }`}
              >
                {opt.sample}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
