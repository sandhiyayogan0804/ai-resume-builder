import { Monitor, RotateCcw } from 'lucide-react';

/**
 * Controls website UI preferences (density, app text scale, reduced motion).
 * Visibly separated from Resume Styling — never affects resume content,
 * A4 preview typography, exported PDFs, or ATS scoring.
 */
export default function WebsiteAppearanceSettings({
  preferences,
  onUpdatePreferences,
  onResetPreferences,
  storageWarning,
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 p-3 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 text-xs text-[#1A1A1A]">
        <Monitor className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">Applies to Website Interface Only</p>
          <p className="text-[#6B5B45] mt-0.5">
            These preferences customize workspace spacing, control text size, and motion
            for your demo account. They never alter resume documents, exported PDFs, or ATS analysis.
          </p>
        </div>
      </div>

      {storageWarning && (
        <div
          role="alert"
          className="p-2.5 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000]"
        >
          {storageWarning}
        </div>
      )}

      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-[#1A1A1A] mb-1.5">
          Workspace Layout Density
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'comfortable', label: 'Comfortable Spacing' },
            { id: 'compact', label: 'Compact Workspace' },
          ].map((opt) => {
            const active = preferences.density === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePreferences({ density: opt.id })}
                aria-pressed={active}
                className={`px-3 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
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
          Interface Font Scale
        </span>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'small', label: 'Small' },
            { id: 'default', label: 'Default' },
            { id: 'large', label: 'Large' },
          ].map((opt) => {
            const active = preferences.textSize === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdatePreferences({ textSize: opt.id })}
                aria-pressed={active}
                className={`px-3 py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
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

      <label className="flex items-start gap-2.5 p-3 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(preferences.reducedMotion)}
          onChange={(e) =>
            onUpdatePreferences({ reducedMotion: e.target.checked })
          }
          className="mt-0.5 accent-[#8B0000]"
        />
        <span className="text-xs text-[#1A1A1A]">
          <strong>Reduce Interface Animations</strong>
          <span className="block text-[#6B5B45] mt-0.5">
            Minimizes website hover and panel transitions across the application chrome.
          </span>
        </span>
      </label>

      <div className="pt-1">
        <button
          type="button"
          onClick={onResetPreferences}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 text-[#1A1A1A] hover:bg-[#E8D5A8] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Reset Website Appearance</span>
        </button>
      </div>
    </div>
  );
}
