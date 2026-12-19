import { useState } from 'react';
import {
  Save,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
} from '../../data/resumeTemplates';
import TemplateGallery from './TemplateGallery';
import TemplatePreviewDialog from './TemplatePreviewDialog';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]">
        <Clock className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
      Not Started
    </span>
  );
}

/**
 * Module 10 – Template Selection section inside Resume Builder.
 */
export default function TemplateSelection({
  resumeData,
  selectedTemplateId,
  templateStatus,
  onSelectTemplate,
  onRestoreDefault,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const effectiveId = selectedTemplateId || DEFAULT_TEMPLATE_ID;
  const activeTemplateDef = getTemplateById(effectiveId);
  const hasExplicitSelection = Boolean(selectedTemplateId);

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      <div className="pb-4 border-b border-[#C9A86A]">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
          Step 7 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Choose Your Resume Template
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Select a professional resume layout that suits your career goals.
        </p>
      </div>

      {/* Status & Current Selection Indicator */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              Template Selection Status:
            </span>
            <StatusBadge status={templateStatus} />
          </div>
          <p className="text-xs text-[#6B5B45]">
            {hasExplicitSelection ? (
              <>
                Applied template:{' '}
                <strong className="text-[#1A1A1A]">
                  {activeTemplateDef.name}
                </strong>
                . All your resume sections and content remain intact.
              </>
            ) : (
              <>
                Currently showing default preview layout (
                <strong className="text-[#1A1A1A]">
                  {activeTemplateDef.name}
                </strong>
                ). Click &ldquo;Apply Template&rdquo; on any layout below to
                confirm your selection.
              </>
            )}
          </p>
        </div>

        {hasExplicitSelection && effectiveId !== DEFAULT_TEMPLATE_ID && (
          <button
            type="button"
            onClick={onRestoreDefault}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
            <span>Restore Default</span>
          </button>
        )}
      </div>

      {activeTemplateDef.restrictionsNote && (
        <div className="p-3.5 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/35 text-xs text-[#1A1A1A] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{activeTemplateDef.restrictionsNote}</span>
        </div>
      )}

      {/* Searchable & Filterable Gallery */}
      <TemplateGallery
        previewResume={resumeData}
        selectedTemplateId={effectiveId}
        hasExplicitSelection={hasExplicitSelection}
        onPreviewTemplate={(tpl) => setPreviewTemplate(tpl)}
        onApplyTemplate={(tpl) => onSelectTemplate(tpl.id)}
        applyLabel="Apply Template"
      />

      {/* Navigation & Save Actions */}
      <div className="pt-6 border-t-2 border-[#C9A86A] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
            disabled={isSaving}
            onClick={onSaveAndContinue}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm border border-[#C9A86A]/70 bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>Save and Continue</span>
            <ArrowRight className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full-Scale Preview Dialog (does not modify saved template until Apply is clicked) */}
      <TemplatePreviewDialog
        open={Boolean(previewTemplate)}
        template={previewTemplate}
        resume={resumeData}
        isSampleData={false}
        onApply={(tpl) => onSelectTemplate(tpl.id)}
        onClose={() => setPreviewTemplate(null)}
      />
    </div>
  );
}
