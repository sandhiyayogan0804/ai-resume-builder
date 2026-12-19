import { CheckCircle2, Download, Edit3, LayoutDashboard } from 'lucide-react';

/**
 * Displayed when the user clicks Finish Resume after completing validation checks.
 * Honors actual validation/export state without artificial completion percentages.
 */
export default function ResumeCompletion({
  resumeTitle,
  templateName,
  resumeOverallStatus,
  isGeneratingPdf,
  onDownloadPdf,
  onContinueEditing,
  onBackToDashboard,
}) {
  return (
    <div
      role="region"
      aria-label="Resume Completion Summary"
      className="p-5 rounded-sm border-2 border-[#C9A86A] bg-[#E8D5A8]/65 space-y-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-sm bg-[#8B0000] text-[#FFF8E7] flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6 text-[#C9A86A]" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-playfair text-xl font-bold text-[#1A1A1A]">
            Your Resume Is Ready
          </h3>
          <p className="text-xs text-[#6B5B45] mt-1 leading-relaxed">
            <strong>{resumeTitle || 'Untitled Resume'}</strong> ({templateName}) has
            been finalized with status <strong>{resumeOverallStatus}</strong>. All content
            and customizations remain pure black-and-white A4 safe.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 pt-1">
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={isGeneratingPdf}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-sm bg-[#8B0000] text-[#FFF8E7] hover:bg-[#6E0000] disabled:opacity-60 cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>
            {isGeneratingPdf ? 'Generating PDF...' : 'Download Customized PDF'}
          </span>
        </button>

        <button
          type="button"
          onClick={onContinueEditing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Continue Editing</span>
        </button>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-sm border border-[#8B0000] bg-transparent text-[#8B0000] hover:bg-[#8B0000]/10 cursor-pointer"
        >
          <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </div>
  );
}
