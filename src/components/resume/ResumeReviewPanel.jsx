import {
  CheckCircle2,
  Clock,
  Slash,
  AlertTriangle,
  Edit3,
  LayoutTemplate,
  Save,
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
} from 'lucide-react';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
  isValidTemplateId,
} from '../../data/resumeTemplates';
import { getResumeReviewSummary } from '../../utils/validation';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Skipped') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#E8D5A8]/60 border border-[#C9A86A] text-[#6B5B45]">
        <Slash className="w-3 h-3" aria-hidden="true" />
        Skipped
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#1A1A1A]">
        <Clock className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A]/70 text-[#6B5B45]">
      Not Started
    </span>
  );
}

/**
 * Module 11 Centre Panel: "Review Your Resume"
 * Shows section statuses, real cross-section validation warnings,
 * Edit Section / Change Template shortcuts, Mark Review Complete, and builder navigation.
 */
export default function ResumeReviewPanel({
  resumeTitle,
  resumeData,
  selectedTemplateId,
  hasUnsavedChanges,
  sectionStatuses,
  previewStatus,
  onEditSection,
  onChangeTemplate,
  onMarkReviewComplete,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const isTemplateValid =
    !selectedTemplateId || isValidTemplateId(selectedTemplateId);
  const effectiveTemplate = getTemplateById(
    selectedTemplateId && isTemplateValid
      ? selectedTemplateId
      : DEFAULT_TEMPLATE_ID
  );

  const reviewValidation = getResumeReviewSummary(resumeData, {
    selectedTemplateId,
    isTemplateValid,
    hasUnsavedChanges,
  });

  const sectionsList = [
    {
      id: 'personal',
      label: 'Personal Information',
      status: sectionStatuses.personal,
      actionLabel: 'Edit Section',
    },
    {
      id: 'summary',
      label: 'Professional Summary / Career Objective',
      status: sectionStatuses.summary,
      actionLabel: 'Edit Section',
    },
    {
      id: 'education',
      label: 'Education',
      status: sectionStatuses.education,
      actionLabel: 'Edit Section',
    },
    {
      id: 'experience',
      label: 'Work Experience',
      status: sectionStatuses.workExperience,
      actionLabel: 'Edit Section',
    },
    {
      id: 'skills',
      label: 'Skills & Languages',
      status: sectionStatuses.skills,
      actionLabel: 'Edit Section',
    },
    {
      id: 'projects',
      label: 'Projects',
      status: sectionStatuses.projects,
      actionLabel: 'Edit Section',
    },
    {
      id: 'certifications',
      label: 'Certifications',
      status: sectionStatuses.certifications,
      actionLabel: 'Edit Section',
    },
    {
      id: 'aiSuggestions',
      label: 'AI Suggestions',
      status: sectionStatuses.aiSuggestions,
      actionLabel: 'Edit Section',
    },
    {
      id: 'template',
      label: 'Template Selection',
      status: sectionStatuses.template,
      actionLabel: 'Change Template',
    },
  ];

  const hasEnteredContent = Boolean(
    resumeData?.personalInformation?.fullName?.trim() ||
      resumeData?.personalInformation?.email?.trim()
  );

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm space-y-6">
      <div className="pb-4 border-b border-[#C9A86A]">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
          Step 8 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Review Your Resume
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Preview your resume and review your information before finalizing.
        </p>
      </div>

      {/* Resume & Selected Template Overview */}
      <div className="bg-[#E8D5A8]/55 border border-[#C9A86A] rounded-sm p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              Resume Draft Title
            </p>
            <p className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]">
              {resumeTitle}
            </p>
            <p className="text-xs text-[#6B5B45] mt-1">
              Selected Template:{' '}
              <strong className="text-[#1A1A1A]">
                {selectedTemplateId && isTemplateValid
                  ? effectiveTemplate.name
                  : `Default (${effectiveTemplate.name})`}
              </strong>
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#6B5B45]">
                Review Status:
              </span>
              <StatusBadge status={previewStatus} />
            </div>

            <button
              type="button"
              onClick={onChangeTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
            >
              <LayoutTemplate className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>Change Template</span>
            </button>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#C9A86A]/70 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#6B5B45]">
            Zoom, page navigation, and full-screen inspection do not alter saved resume content.
          </span>
          {previewStatus !== 'Completed' && !reviewValidation.hasBlockingErrors && (
            <button
              type="button"
              disabled={isSaving}
              onClick={onMarkReviewComplete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold border border-[#C9A86A]/70 cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>Mark Review Complete</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty/Incomplete State Prompt */}
      {!hasEnteredContent && (
        <div className="p-4 rounded-sm border border-dashed border-[#8B0000]/50 bg-[#E8D5A8]/40 space-y-2.5">
          <p className="text-sm font-semibold text-[#1A1A1A]">
            Resume Information Is Still Minimal
          </p>
          <p className="text-xs text-[#6B5B45]">
            Add your Personal Information first so your resume header displays real contact details instead of an empty placeholder.
          </p>
          <button
            type="button"
            onClick={() => onEditSection('personal')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] text-xs font-semibold cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
            <span>Add Personal Information</span>
          </button>
        </div>
      )}

      {/* Real Validation Warnings */}
      {reviewValidation.warnings.length > 0 && (
        <section
          aria-labelledby="review-warnings-heading"
          className="bg-[#8B0000]/5 border border-[#8B0000]/60 rounded-sm p-4 space-y-3"
        >
          <div className="flex items-center gap-2 text-[#8B0000]">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2
              id="review-warnings-heading"
              className="text-sm font-bold"
            >
              Review Notices ({reviewValidation.warnings.length})
            </h2>
          </div>

          <ul className="space-y-2 list-none m-0 p-0">
            {reviewValidation.warnings.map((w) => (
              <li
                key={w.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-2.5"
              >
                <span className="text-[#1A1A1A]">{w.message}</span>
                {w.sectionId && (
                  <button
                    type="button"
                    onClick={() => onEditSection(w.sectionId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3 h-3 text-[#C9A86A]" aria-hidden="true" />
                    <span>Edit {w.sectionLabel}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section Completion Statuses & Edit Shortcuts */}
      <section aria-labelledby="section-review-list-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="section-review-list-heading"
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
          >
            Resume Section Checklist
          </h2>
          <span className="text-xs text-[#6B5B45]">
            {sectionsList.length} sections
          </span>
        </div>

        <div className="divide-y divide-[#C9A86A]/60 border border-[#C9A86A] rounded-sm bg-[#FFF8E7]">
          {sectionsList.map((sec) => (
            <div
              key={sec.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1A1A1A]">
                  {sec.label}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge status={sec.status} />
                <button
                  type="button"
                  onClick={() => onEditSection(sec.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#C9A86A] bg-[#E8D5A8]/55 hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3 h-3 text-[#8B0000]" aria-hidden="true" />
                  <span>{sec.actionLabel}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <p className="text-xs text-[#6B5B45] flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Optional or intentionally skipped sections do not block resume review completion. Overall resume status remains Draft until future finalization modules.
          </span>
        </p>
      </section>

      {/* Footer Actions */}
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
    </div>
  );
}
