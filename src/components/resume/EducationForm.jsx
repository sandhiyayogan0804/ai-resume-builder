import { useState } from 'react';
import {
  Plus,
  Save,
  ArrowLeft,
  ArrowRight,
  SkipForward,
  GraduationCap,
  CheckCircle2,
  Clock,
  Slash,
} from 'lucide-react';
import EducationEntry from './EducationEntry';
import ConfirmDialog from '../common/ConfirmDialog';
import { getEducationSectionStatus } from '../../utils/validation';

function StatusBadge({ status }) {
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#8B0000]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Completed
      </span>
    );
  }
  if (status === 'Skipped') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
        <Slash className="w-3.5 h-3.5" aria-hidden="true" />
        Skipped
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
 * Centre-column Education management form supporting multiple qualifications,
 * reordering, deletion confirmation, explicit section skipping, draft saving,
 * and navigation to Previous (Personal Information) / Save and Continue / Dashboard.
 */
export default function EducationForm({
  entries,
  isSkipped,
  entryErrors,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onMoveEntry,
  onToggleSkip,
  onPrevious,
  onSaveDraft,
  onSaveAndContinue,
  onBackToDashboard,
  isSaving,
}) {
  const [expandedIds, setExpandedIds] = useState(() =>
    entries.length > 0 ? { [entries[0].id]: true } : {}
  );
  const [pendingDeleteEntry, setPendingDeleteEntry] = useState(null);

  const sectionStatus = getEducationSectionStatus({
    education: entries,
    isSkipped,
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAdd = () => {
    const newId = onAddEntry();
    if (newId) {
      setExpandedIds((prev) => ({ ...prev, [newId]: true }));
    }
  };

  return (
    <div className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-5 sm:p-7 shadow-sm">
      <div className="mb-5 pb-4 border-b border-[#C9A86A]">
        <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
          Step 2 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Education
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Add your academic qualifications and educational achievements.
        </p>
      </div>

      {/* Section-Level Status & Explicit Skip Control */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              Education Section Status:
            </span>
            <StatusBadge status={sectionStatus} />
          </div>
          <p className="text-xs text-[#6B5B45]">
            {sectionStatus === 'Skipped'
              ? 'Education is currently skipped and will not appear in your resume preview.'
              : sectionStatus === 'Completed'
                ? 'All entered education entries meet required validation.'
                : sectionStatus === 'In Progress'
                  ? 'Complete required fields in each entry to mark this section completed.'
                  : 'Add an academic qualification below or skip this section if not needed.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleSkip(!isSkipped)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer shrink-0"
        >
          <SkipForward className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>{isSkipped ? 'Include Education Section' : 'Skip Education Section'}</span>
        </button>
      </div>

      {/* Skipped View or Education Entry Cards */}
      {isSkipped ? (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-8 text-center mb-6">
          <GraduationCap
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
            Education Section Skipped
          </h2>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            You chose not to include academic qualifications in this resume.
            Your existing entries (if any) remain preserved and can be restored
            at any time.
          </p>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <span>Add or Edit Education</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {entries.length === 0 ? (
            <div className="bg-[#E8D5A8]/30 border border-dashed border-[#C9A86A] rounded-sm p-8 text-center">
              <GraduationCap
                className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
                aria-hidden="true"
              />
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A] mb-1">
                No Education Qualifications Added Yet
              </h2>
              <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
                Add your school, diploma, or university degrees in the order you
                want them displayed on your resume.
              </p>
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                <span>Add Education</span>
              </button>
            </div>
          ) : (
            <>
              {entries.map((entry, idx) => (
                <EducationEntry
                  key={entry.id}
                  entry={entry}
                  index={idx}
                  totalCount={entries.length}
                  expanded={Boolean(expandedIds[entry.id])}
                  errors={entryErrors?.[entry.id]}
                  onToggleExpand={() => toggleExpand(entry.id)}
                  onUpdate={(patch) => onUpdateEntry(entry.id, patch)}
                  onMoveUp={() => onMoveEntry(idx, idx - 1)}
                  onMoveDown={() => onMoveEntry(idx, idx + 1)}
                  onRequestDelete={() => setPendingDeleteEntry(entry)}
                />
              ))}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border-2 border-[#C9A86A] bg-[#E8D5A8]/60 hover:bg-[#E8D5A8] text-sm font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#8B0000]" aria-hidden="true" />
                  <span>Add Another Education</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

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

      {/* Delete Education Entry Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingDeleteEntry)}
        title="Delete Education Entry"
        message={`Are you sure you want to remove "${
          pendingDeleteEntry?.institutionName?.trim() || 'this education entry'
        }"?`}
        details="This entry will be removed from your resume draft and live preview."
        confirmLabel="Delete Entry"
        cancelLabel="Cancel"
        onCancel={() => setPendingDeleteEntry(null)}
        onConfirm={() => {
          if (pendingDeleteEntry) {
            onDeleteEntry(pendingDeleteEntry.id);
          }
          setPendingDeleteEntry(null);
        }}
      />
    </div>
  );
}
