import { useState } from 'react';
import {
  Plus,
  Save,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Slash,
  Info,
} from 'lucide-react';
import CertificationEntry from './CertificationEntry';
import ConfirmDialog from '../common/ConfirmDialog';
import { getCertificationsSectionStatus } from '../../utils/validation';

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
 * Certifications management form supporting multiple entries, reordering,
 * confirmed deletion, independent skip/restore toggle, draft save,
 * Previous (back to Projects), and Save and Continue.
 */
export default function CertificationsForm({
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

  const sectionStatus = getCertificationsSectionStatus({
    certifications: entries,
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
    <div className="space-y-6">
      {/* Status & Independent Skip Control */}
      <div className="bg-[#E8D5A8]/50 border border-[#C9A86A] rounded-sm p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#6B5B45]">
              Certifications Status:
            </span>
            <StatusBadge status={sectionStatus} />
          </div>
          {entries.length > 0 && (
            <span className="text-xs text-[#6B5B45]">
              {entries.length}{' '}
              {entries.length === 1 ? 'certification' : 'certifications'} saved
            </span>
          )}
        </div>

        <div className="pt-2.5 border-t border-[#C9A86A]/60">
          <label
            htmlFor="skip-certifications-toggle"
            className="flex items-start gap-2.5 cursor-pointer"
          >
            <input
              id="skip-certifications-toggle"
              type="checkbox"
              checked={Boolean(isSkipped)}
              onChange={(e) => onToggleSkip(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#8B0000] cursor-pointer shrink-0"
            />
            <span className="text-sm font-medium text-[#1A1A1A]">
              I do not have certifications to include.
            </span>
          </label>

          {isSkipped && entries.length > 0 && (
            <p className="mt-2 text-xs text-[#6B5B45] flex items-start gap-1.5 pl-6">
              <Info className="w-3.5 h-3.5 text-[#8B0000] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Skipping hides your {entries.length} saved certification{' '}
                {entries.length === 1 ? 'record' : 'records'} from the resume
                preview without deleting them. Uncheck this option anytime to
                restore them.
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Skipped View or Certification List */}
      {isSkipped ? (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-8 text-center">
          <Award
            className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
            aria-hidden="true"
          />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[#1A1A1A] mb-1.5">
            Certifications Section Skipped
          </h2>
          <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
            The Certifications section is excluded from your resume preview.
            Your saved records remain safely preserved in this draft.
          </p>
          <button
            type="button"
            onClick={() => onToggleSkip(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] cursor-pointer"
          >
            <span>
              {entries.length > 0
                ? 'Restore Saved Certifications'
                : 'Add Certifications Instead'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.length === 0 ? (
            <div className="bg-[#E8D5A8]/30 border border-dashed border-[#C9A86A] rounded-sm p-8 text-center">
              <Award
                className="w-10 h-10 mx-auto text-[#8B0000] mb-3"
                aria-hidden="true"
              />
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A] mb-1">
                No Certifications Added Yet
              </h2>
              <p className="text-sm text-[#6B5B45] max-w-md mx-auto mb-5">
                Add professional certifications, completed courses, or workshop
                certificates using your actual credentials.
              </p>
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                <span>Add Certification</span>
              </button>
            </div>
          ) : (
            <>
              {entries.map((entry, idx) => (
                <CertificationEntry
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
                  <span>Add Certification</span>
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

      <ConfirmDialog
        open={Boolean(pendingDeleteEntry)}
        title="Delete Certification"
        message={`Are you sure you want to remove "${
          pendingDeleteEntry?.name?.trim() || 'this certification'
        }"?`}
        details="This certification will be removed from your resume draft and live preview."
        confirmLabel="Delete Certification"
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
