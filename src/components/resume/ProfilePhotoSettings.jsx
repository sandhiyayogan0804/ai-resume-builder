import { User, Info } from 'lucide-react';

/**
 * Grayscale profile photograph size and frame controls.
 * Strictly hidden/disabled when the user hasn't enabled a photo OR when the selected
 * template (e.g. ATS-Oriented) forbids photographs.
 */
export default function ProfilePhotoSettings({
  photoSettings,
  supportsPhoto,
  photoEnabledByUser,
  onUpdatePhoto,
}) {
  if (!supportsPhoto) {
    return (
      <div className="flex items-start gap-2 p-3 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/45 text-xs text-[#1A1A1A]">
        <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Profile photos are omitted by the <strong>ATS-Oriented</strong> template to keep the document plain text. Switch to another template in Module 10 if you want photo options.
        </p>
      </div>
    );
  }

  if (!photoEnabledByUser) {
    return (
      <div className="flex items-start gap-2 p-3 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-xs text-[#6B5B45]">
        <User className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Profile photo display is currently turned off in <strong>Personal Information</strong>. Upload a photo and enable &ldquo;Include Photo in Resume&rdquo; there if you wish to customize its grayscale size and frame.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3 rounded-sm border border-[#C9A86A] bg-[#FFF8E7]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#1A1A1A]">
          Grayscale Profile Photo Framing
        </span>
        <span className="text-[11px] text-[#6B5B45]">Always exported in grayscale</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="custom-photo-size"
            className="block text-[11px] font-semibold text-[#1A1A1A] mb-1"
          >
            Photo Size
          </label>
          <select
            id="custom-photo-size"
            value={photoSettings.size}
            onChange={(e) => onUpdatePhoto({ size: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
          >
            <option value="default">Template Default</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="custom-photo-shape"
            className="block text-[11px] font-semibold text-[#1A1A1A] mb-1"
          >
            Frame Shape
          </label>
          <select
            id="custom-photo-shape"
            value={photoSettings.shape}
            onChange={(e) => onUpdatePhoto({ shape: e.target.value })}
            className="w-full px-2.5 py-1.5 text-xs bg-[#FFF8E7] text-[#1A1A1A] border border-[#C9A86A] rounded-sm focus:outline-none focus:border-[#8B0000]"
          >
            <option value="default">Template Default</option>
            <option value="square">Square Edges</option>
            <option value="rounded">Subtle Rounded</option>
            <option value="circular">Circular Portrait</option>
          </select>
        </div>
      </div>
    </div>
  );
}
