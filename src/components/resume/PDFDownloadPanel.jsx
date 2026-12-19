import { useState } from 'react';
import {
  Save,
  ArrowLeft,
  ArrowRight,
  Edit3,
  LayoutTemplate,
  CheckCircle2,
  Clock,
  Slash,
  Award,
  AlertTriangle,
  History,
  Trash2,
  SkipForward,
  Info,
} from 'lucide-react';
import PDFValidationSummary from './PDFValidationSummary';
import PDFExportSettings from './PDFExportSettings';
import PDFGenerationStatus from './PDFGenerationStatus';
import PDFDownloadButton from './PDFDownloadButton';
import GeneratedPDFPreview from './GeneratedPDFPreview';
import ConfirmDialog from '../common/ConfirmDialog';

function SectionStatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Skipped') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#E8D5A8]/60 border border-[#C9A86A] text-[#6B5B45]">
        <Slash className="w-3.5 h-3.5" aria-hidden="true" />
        Skipped
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]">
        <Clock className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
      Not Started
    </span>
  );
}

function formatHistoryBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Module 13 Centre UI Panel – "Download Your Resume".
 */
export default function PDFDownloadPanel({
  resumeTitle,
  resumeOverallStatus,
  selectedTemplateName,
  isTemplateSupported,
  pdfSectionStatus,
  validationResult,
  atsAnalysis,
  isAtsOutdated,
  isExportOutdated,
  fileNameInput,
  onChangeFileName,
  onResetDefaultFileName,
  previewPageCount,
  previewMode,
  exportState,
  onDownloadPdf,
  onPrintResume,
  onConfirmPdfCompleted,
  onFinishResume,
  onToggleSkipPdf,
  onPrevious,
  onEditResume,
  onChangeTemplate,
  onReviewAts,
  onSaveDraft,
  onContinueNextModule,
  onBackToDashboard,
  exportHistory = [],
  onClearExportHistory,
  isSaving,
}) {
  const [incompleteConfirmOpen, setIncompleteConfirmOpen] = useState(false);
  const [finishConfirmOpen, setFinishConfirmOpen] = useState(false);

  const handleRequestDownload = () => {
    if (!validationResult.canExport) {
      onDownloadPdf();
      return;
    }
    if (validationResult.hasIncompleteWarnings) {
      setIncompleteConfirmOpen(true);
      return;
    }
    onDownloadPdf();
  };

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-[#C9A86A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45]">
            Step 10 of Resume Builder &bull; Client-Side PDF Export
          </p>
          <SectionStatusBadge status={pdfSectionStatus} />
        </div>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Download Your Resume
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Export your professional resume as a PDF document.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#6B5B45]">
          <span>
            Resume: <strong className="text-[#1A1A1A]">{resumeTitle}</strong>
          </span>
          <span>&bull;</span>
          <span>
            Resume Status:{' '}
            <strong className="text-[#8B0000]">
              {resumeOverallStatus || 'Draft'}
            </strong>
          </span>
        </div>
      </div>

      {/* Outdated Export Banner */}
      {isExportOutdated && (
        <div
          role="status"
          className="p-3.5 rounded-sm border border-[#8B0000] bg-[#8B0000]/10 text-xs text-[#8B0000] flex items-center gap-2 font-semibold"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Resume updated &ndash; Generate a new PDF to include your latest edits.</span>
        </div>
      )}

      {/* Validation & ATS Summary */}
      <PDFValidationSummary
        validationResult={validationResult}
        atsAnalysis={atsAnalysis}
        isAtsOutdated={isAtsOutdated}
        onEditSection={onEditResume}
        onReviewAts={onReviewAts}
      />

      {/* Export Settings & Real Generated PDF Stats */}
      <PDFExportSettings
        resumeTitle={resumeTitle}
        selectedTemplateName={selectedTemplateName}
        isTemplateSupported={isTemplateSupported}
        fileNameInput={fileNameInput}
        onChangeFileName={onChangeFileName}
        onResetDefaultFileName={onResetDefaultFileName}
        previewPageCount={previewPageCount}
        previewMode={previewMode}
        generatedPdf={exportState.generatedPdf}
      />

      {/* Download & Secondary Print Actions */}
      <div className="space-y-4">
        <PDFDownloadButton
          canExport={validationResult.canExport}
          isGenerating={exportState.isGenerating}
          isTemplateSupported={isTemplateSupported}
          hasIncompleteWarnings={validationResult.hasIncompleteWarnings}
          onDownloadPdf={handleRequestDownload}
          onPrintResume={onPrintResume}
        />

        <p className="text-[11px] text-[#6B5B45] flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Download PDF creates a selectable, text-based A4 PDF directly in your browser using @react-pdf/renderer. Print / Save as PDF opens your browser&apos;s print dialog (choose &ldquo;Save as PDF&rdquo; as a secondary fallback); exact line wrapping may differ slightly between HTML preview and PDF.
          </span>
        </p>

        <PDFGenerationStatus
          status={exportState.status}
          statusDetail={exportState.statusDetail}
          errorMessage={exportState.errorMessage}
          limitationWarnings={exportState.limitationWarnings}
          storageWarning={exportState.storageWarning}
          isGenerating={exportState.isGenerating}
          onRetry={onDownloadPdf}
          onPrint={onPrintResume}
        />

        {exportState.generatedPdf && pdfSectionStatus !== 'Completed' && !isExportOutdated && (
          <div className="p-3.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#1A1A1A]">
              PDF generated. Confirm if you have reviewed the exported document and consider this step finished.
            </span>
            <button
              type="button"
              onClick={onConfirmPdfCompleted}
              className="px-3.5 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold cursor-pointer"
            >
              Confirm Export Complete
            </button>
          </div>
        )}
      </div>

      {/* Actual Generated PDF Viewer */}
      <GeneratedPDFPreview generatedPdf={exportState.generatedPdf} />

      {/* Finish Resume Action Card */}
      <section className="p-4 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-[#1A1A1A]">
            Finalize Resume Status
          </h2>
          <p className="text-xs text-[#6B5B45] mt-0.5">
            {resumeOverallStatus === 'Completed'
              ? 'This resume is currently marked Completed. You can continue editing or downloading updated copies anytime.'
              : 'When required information passes validation and your draft is saved, mark this resume Completed.'}
          </p>
        </div>

        {resumeOverallStatus !== 'Completed' && (
          <button
            type="button"
            disabled={isSaving}
            onClick={() => setFinishConfirmOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold border border-[#C9A86A]/70 cursor-pointer shrink-0 disabled:opacity-60"
          >
            <Award className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
            <span>Finish Resume</span>
          </button>
        )}
      </section>

      {/* Lightweight Local Export History */}
      {exportHistory.length > 0 && (
        <section aria-labelledby="export-history-heading" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="export-history-heading"
              className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45] flex items-center gap-1.5"
            >
              <History className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>Local Export History ({exportHistory.length})</span>
            </h2>
            <button
              type="button"
              onClick={onClearExportHistory}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8B0000] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
              <span>Clear Export History</span>
            </button>
          </div>

          <div className="divide-y divide-[#C9A86A]/50 border border-[#C9A86A] rounded-sm bg-[#FFF8E7] text-xs">
            {exportHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-3 py-2 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-medium text-[#1A1A1A] break-all">
                  {item.fileName}
                </span>
                <span className="text-[#6B5B45]">
                  {formatHistoryBytes(item.fileSizeBytes)}
                  {typeof item.pageCount === 'number'
                    ? ` • ${item.pageCount}p`
                    : ''}{' '}
                  &bull; {new Date(item.generatedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick Edit & Template Links */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#C9A86A]/60">
        <button
          type="button"
          onClick={() => onEditResume('personal')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Edit Resume</span>
        </button>

        <button
          type="button"
          onClick={onChangeTemplate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] cursor-pointer"
        >
          <LayoutTemplate className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Change Template</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSkipPdf(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-medium text-[#6B5B45] cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Skip Export for Now</span>
        </button>
      </div>

      {/* Main Builder Navigation Footer */}
      <div className="pt-5 border-t-2 border-[#C9A86A] flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrevious}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-sm font-medium text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <span>Back to Dashboard</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm border-2 border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-sm font-semibold text-[#1A1A1A] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={onContinueNextModule}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm border border-[#C9A86A]/70 bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] shadow-sm transition-colors cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Incomplete Draft Confirmation Dialog */}
      <ConfirmDialog
        open={incompleteConfirmOpen}
        title="Download Incomplete Resume Draft?"
        message="Some validation notices were detected in your resume."
        details="You can return to edit the highlighted fields first, or proceed to export the current draft PDF as-is."
        confirmLabel="Download Draft PDF"
        cancelLabel="Edit Resume First"
        onCancel={() => setIncompleteConfirmOpen(false)}
        onConfirm={() => {
          setIncompleteConfirmOpen(false);
          onDownloadPdf();
        }}
      />

      {/* Finish Resume Confirmation Dialog */}
      <ConfirmDialog
        open={finishConfirmOpen}
        title="Mark Resume as Completed?"
        message={`Confirm marking "${resumeTitle}" as Completed?`}
        details="Required Personal Information, non-skipped entries, and the selected template will be validated and saved. You can still edit or export updated copies anytime."
        confirmLabel="Confirm & Finish Resume"
        cancelLabel="Keep as Draft"
        onCancel={() => setFinishConfirmOpen(false)}
        onConfirm={() => {
          setFinishConfirmOpen(false);
          onFinishResume();
        }}
      />
    </div>
  );
}
