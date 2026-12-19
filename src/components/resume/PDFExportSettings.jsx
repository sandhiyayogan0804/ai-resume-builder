import { FileText } from 'lucide-react';
import { sanitizePdfFileName } from '../../utils/fileNameUtils';

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Editable PDF File Name and read-only PDF export specifications card.
 * Displays actual generated PDF file size and page count only after real generation.
 */
export default function PDFExportSettings({
  resumeTitle,
  selectedTemplateName,
  isTemplateSupported,
  fileNameInput,
  onChangeFileName,
  onResetDefaultFileName,
  previewPageCount,
  previewMode,
  generatedPdf,
}) {
  const effectiveFileName = sanitizePdfFileName(fileNameInput, resumeTitle || 'Resume');

  return (
    <section
      aria-labelledby="pdf-settings-heading"
      className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center gap-2">
        <FileText className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
        <h2
          id="pdf-settings-heading"
          className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
        >
          Download Settings
        </h2>
      </div>

      {/* Editable File Name */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <label
            htmlFor="pdf-file-name-input"
            className="block text-xs font-semibold text-[#1A1A1A]"
          >
            PDF File Name (Changing this does not rename your saved resume)
          </label>
          <button
            type="button"
            onClick={onResetDefaultFileName}
            className="text-[11px] font-semibold text-[#8B0000] hover:underline cursor-pointer"
          >
            Reset Default Name
          </button>
        </div>

        <input
          id="pdf-file-name-input"
          type="text"
          value={fileNameInput}
          onChange={(e) => onChangeFileName(e.target.value)}
          maxLength={100}
          placeholder="Your_Name_Resume.pdf"
          className="w-full px-3.5 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
        />
        <p className="mt-1 text-[11px] text-[#6B5B45] break-all">
          Export file name: <strong className="text-[#1A1A1A]">{effectiveFileName}</strong>
        </p>
      </div>

      {/* Document Settings Matrix */}
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            File Format
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5">
            PDF (Text-Based)
          </dd>
        </div>

        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            Paper Size
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5">
            A4 (210 &times; 297 mm)
          </dd>
        </div>

        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            Orientation
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5">Portrait</dd>
        </div>

        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            Selected Template
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5 truncate">
            {selectedTemplateName}
            {!isTemplateSupported && ' (Unsupported)'}
          </dd>
        </div>

        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            Document Colour
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5">
            Black &amp; White
          </dd>
        </div>

        <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5">
          <dt className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold">
            Preview Pages
          </dt>
          <dd className="font-semibold text-[#1A1A1A] mt-0.5">
            {previewMode === 'continuous'
              ? 'Continuous View'
              : typeof previewPageCount === 'number'
                ? `${previewPageCount} ${previewPageCount === 1 ? 'Page' : 'Pages'}`
                : 'Measured dynamically'}
          </dd>
        </div>
      </dl>

      {/* Actual Generated PDF Stats (only shown after real PDF Blob generation) */}
      {generatedPdf && (
        <div className="pt-3 border-t border-[#C9A86A]/70 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="bg-[#FFF8E7] border border-[#8B0000]/40 rounded-sm p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold block">
              Generated PDF Size
            </span>
            <strong className="text-[#8B0000]">
              {formatBytes(generatedPdf.fileSizeBytes)}
            </strong>
          </div>
          <div className="bg-[#FFF8E7] border border-[#8B0000]/40 rounded-sm p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold block">
              Generated PDF Pages
            </span>
            <strong className="text-[#1A1A1A]">
              {typeof generatedPdf.pageCount === 'number'
                ? `${generatedPdf.pageCount} ${generatedPdf.pageCount === 1 ? 'Page' : 'Pages'}`
                : 'Generated'}
            </strong>
          </div>
          <div className="bg-[#FFF8E7] border border-[#8B0000]/40 rounded-sm p-2.5">
            <span className="text-[10px] uppercase tracking-wider text-[#6B5B45] font-semibold block">
              Generated At
            </span>
            <strong className="text-[#1A1A1A]">
              {new Date(generatedPdf.generatedAt).toLocaleTimeString()}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
}
