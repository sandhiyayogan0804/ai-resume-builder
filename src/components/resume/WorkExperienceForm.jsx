import { useState } from 'react';
import {
  Plus,
  Save,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Slash,
  Info,
} from 'lucide-react';
import WorkExperienceEntry from './WorkExperienceEntry';
import ConfirmDialog from '../common/ConfirmDialog';
import { getWorkExperienceSectionStatus } from '../../utils/validation';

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
 * Centre-column Work Experience form supporting multiple entries, reordering,
 * deletion confirmation, "Fresher / No Work Experience" toggle (preserving existing
 * records safely), draft saving, and navigation.
 */
export default function WorkExperienceForm({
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

  const sectionStatus = getWorkExperienceSectionStatus({
    workExperience: entries,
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
          Step 3 of Resume Builder
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-2xl sm:text-3xl font-bold text-[#1A1A1A] mb-1.5">
          Work Experience
        </h1>
        <p className="text-sm text-[#6B5B45]">
          Add your professional experience, internships and employment history.
        </p>
      </div>

      {/* Section Status & Fresher / No Work Experience Option */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              Work Experience Status:
            </span>
            <StatusBadge status={sectionStatus} />
          </div>
          {entries.length > 0 && (
            <span className="text-xs text-[#6B5B45]">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} saved
            </span>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#C9A86A]/60">
          <label
            htmlFor="fresher-skip-toggle"
            className="flex items-start gap-2.5 cursor-pointer"
          >
            <input
              id="fresher-skip-toggle"
              type="checkbox"
              checked={Boolean(isSkipped)}
              onChange={(e) => onToggleSkip(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#8B0000] cursor-pointer shrink-0"
            />
            <span className="text-sm font-medium text-[#1A1A1A]">
              I am a fresher / I do not have work experience.
            </span>
          </label>

          {isSkipped && entries.length > 0 && (
            <p className="mt-2 text-xs text-[#6B5B45] flex items-start gap-1.5 pl-6">
              <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your {entries.length} existing work experience{' '}
                {entries.length === 1 ? 'record is' : 'records are'} preserved in
                your draft and hidden from the resume preview. Uncheck this
                option at any time to restore them.
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Skipped State or Experience Entry List */}
      {isSkipped ? (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-8 text-center mb-6">
          <Briefcase
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
            Work Experience Skipped (Fresher)
          </h2>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            The Work Experience section is excluded from your resume preview so
            you can continue without adding employment history.
          </p>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <span>
              {entries.length > 0
                ? 'Restore Saved Work Experience'
                : 'Add Work Experience Instead'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {entries.length === 0 ? (
            <div className="bg-[#E8D5A8]/30 border border-dashed border-[#C9A86A] rounded-sm p-8 text-center">
              <Briefcase
                className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
                aria-hidden="true"
              />
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A] mb-1">
                No Work Experience Added Yet
              </h2>
              <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
                Add full-time roles, internships, freelance projects, or
                volunteer experience, or select the fresher option above.
              </p>
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                <span>Add Experience</span>
              </button>
            </div>
          ) : (
            <>
              {entries.map((entry, idx) => (
                <WorkExperienceEntry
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
                  <span>Add Another Experience</span>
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

      {/* Delete Work Experience Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingDeleteEntry)}
        title="Delete Work Experience Entry"
        message={`Are you sure you want to remove "${
          pendingDeleteEntry?.companyName?.trim() ||
          pendingDeleteEntry?.jobTitle?.trim() ||
          'this work experience entry'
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
