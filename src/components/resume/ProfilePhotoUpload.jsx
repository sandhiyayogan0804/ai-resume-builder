import { useRef, useState } from 'react';
import { Upload, RefreshCw, Trash2, User, AlertCircle } from 'lucide-react';
import { validateProfilePhotoFile } from '../../utils/validation';

/**
 * Optional profile photo uploader supporting JPG, JPEG, and PNG up to 2 MB.
 * Keeps the photo excluded from the resume preview by default unless
 * the user enables "Include Photo in Resume".
 */
export default function ProfilePhotoUpload({
  photoDataUrl,
  includePhoto,
  onPhotoChange,
  onIncludePhotoChange,
}) {
  const fileInputRef = useRef(null);
  const [photoError, setPhotoError] = useState('');
  const [isReading, setIsReading] = useState(false);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file after error/removal triggers change
    event.target.value = '';

    if (!file) return;

    setPhotoError('');
    const validation = validateProfilePhotoFile(file);
    if (!validation.valid) {
      setPhotoError(validation.error);
      return;
    }

    setIsReading(true);
    const reader = new FileReader();

    reader.onload = () => {
      setIsReading(false);
      if (typeof reader.result === 'string') {
        onPhotoChange(reader.result);
      } else {
        setPhotoError('Unable to process the selected image file.');
      }
    };

    reader.onerror = () => {
      setIsReading(false);
      setPhotoError('Failed to read the selected image. Please try another file.');
    };

    reader.readAsDataURL(file);
  };

  const handleTriggerUpload = () => {
    setPhotoError('');
    fileInputRef.current?.click();
  };

  const handleRemovePhoto = () => {
    setPhotoError('');
    onPhotoChange(null);
    onIncludePhotoChange(false);
  };

  return (
    <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Thumbnail Preview */}
          <div className="w-16 h-16 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] flex items-center justify-center overflow-hidden shrink-0">
            {photoDataUrl ? (
              <img
                src={photoDataUrl}
                alt="Uploaded profile preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-7 h-7 text-[#6B5B45]" aria-hidden="true" />
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#1A1A1A]">
              Profile Photo <span className="font-normal text-[#6B5B45]">(Optional)</span>
            </h3>
            <p className="text-xs text-[#6B5B45] mt-0.5">
              JPG, JPEG, or PNG up to 2 MB. Hidden from the resume by default for
              ATS compatibility.
            </p>
          </div>
        </div>

        {/* Hidden Native File Input */}
        <input
          ref={fileInputRef}
          id="profile-photo-input"
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleFileSelect}
          className="sr-only"
        />

        {/* Upload / Replace / Remove Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isReading}
            onClick={handleTriggerUpload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-60"
          >
            {photoDataUrl ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                <span>{isReading ? 'Processing...' : 'Replace Photo'}</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                <span>{isReading ? 'Processing...' : 'Upload Photo'}</span>
              </>
            )}
          </button>

          {photoDataUrl && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#8B0000]/50 bg-[#FFF8E7] hover:bg-[#8B0000] text-xs font-semibold text-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {/* Include Photo in Resume Toggle */}
      <div className="mt-4 pt-3 border-t border-[#C9A86A]/50 flex items-center justify-between gap-4">
        <label
          htmlFor="include-photo-toggle"
          className="text-xs sm:text-sm text-[#1A1A1A] font-medium cursor-pointer"
        >
          Include Photo in Resume{' '}
          <span className="text-xs font-normal text-[#6B5B45]">
            (rendered in grayscale inside the document)
          </span>
        </label>

        <input
          id="include-photo-toggle"
          type="checkbox"
          checked={Boolean(includePhoto)}
          disabled={!photoDataUrl}
          onChange={(e) => onIncludePhotoChange(e.target.checked)}
          className="w-4 h-4 accent-[#8B0000] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {photoError && (
        <p
          role="alert"
          className="mt-3 text-xs font-medium text-[#8B0000] flex items-center gap-1.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{photoError}</span>
        </p>
      )}
    </div>
  );
}
