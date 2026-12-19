import { useState } from 'react';
import { ExternalLink, FileSearch, Eye, EyeOff } from 'lucide-react';

/**
 * Renders preview / direct view of the ACTUAL generated PDF Blob (not HTML preview).
 * Automatically clears when `generatedPdf` is invalidated on content/template changes.
 */
export default function GeneratedPDFPreview({ generatedPdf }) {
  const [showEmbedded, setShowEmbedded] = useState(false);

  if (!generatedPdf || !generatedPdf.objectUrl) return null;

  return (
    <section
      aria-labelledby="gen-pdf-preview-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileSearch className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
          <div>
            <h3
              id="gen-pdf-preview-heading"
              className="text-sm font-bold text-[#1A1A1A]"
            >
              Generated PDF Output Viewer
            </h3>
            <p className="text-[11px] text-[#6B5B45]">
              Inspecting the actual @react-pdf/renderer PDF Blob ({generatedPdf.fileName})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEmbedded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
          >
            {showEmbedded ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                <span>Hide PDF Frame</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                <span>Inspect Generated PDF</span>
              </>
            )}
          </button>

          <a
            href={generatedPdf.objectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] border border-[#C9A86A]/70"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span>Open Generated PDF</span>
          </a>
        </div>
      </div>

      {showEmbedded && (
        <div className="border border-[#C9A86A] rounded-sm overflow-hidden bg-white">
          <iframe
            src={generatedPdf.objectUrl}
            title={`Generated PDF Preview: ${generatedPdf.fileName}`}
            className="w-full h-[460px] bg-white"
          />
          <p className="px-3 py-2 text-[11px] text-[#6B5B45] bg-[#FFF8E7] border-t border-[#C9A86A]/60">
            Note: Browser PDF frame rendering depends on your browser&apos;s built-in PDF viewer. Use &ldquo;Open Generated PDF&rdquo; if the inline frame is blocked.
          </p>
        </div>
      )}
    </section>
  );
}
