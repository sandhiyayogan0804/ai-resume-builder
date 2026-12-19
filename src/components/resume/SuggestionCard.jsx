import { useState } from 'react';
import {
  Check,
  Edit2,
  Copy,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import ContentComparison from './ContentComparison';

/**
 * Reusable rule-based Suggestion Card with Accept, Edit, Copy, and Dismiss actions.
 */
export default function SuggestionCard({
  card,
  onAccept,
  onDismiss,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(card.suggestedContent || '');
  const [copyStatus, setCopyStatus] = useState(null); // { ok: boolean, message: string }
  const [editError, setEditError] = useState('');

  const handleCopy = async () => {
    setCopyStatus(null);
    const textToCopy = isEditing ? draftText : card.suggestedContent;
    try {
      if (!navigator?.clipboard?.writeText) {
        setCopyStatus({
          ok: false,
          message: 'Clipboard access is unavailable in this browser context.',
        });
        return;
      }
      await navigator.clipboard.writeText(textToCopy);
      setCopyStatus({ ok: true, message: 'Copied to clipboard.' });
    } catch {
      setCopyStatus({
        ok: false,
        message: 'Unable to copy text to clipboard.',
      });
    }
  };

  const handleAcceptClick = () => {
    setEditError('');
    const finalText = isEditing ? draftText : card.suggestedContent;
    if (!finalText || !finalText.trim()) {
      setEditError('Suggested content cannot be empty.');
      return;
    }
    onAccept(card, finalText.trim());
    setIsEditing(false);
  };

  return (
    <article className="bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm p-4 sm:p-5 shadow-sm space-y-3.5">
      {/* Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#C9A86A]/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-sm bg-[#E8D5A8] text-[#1A1A1A] border border-[#C9A86A]">
            {card.category}
          </span>
          <span className="text-xs text-[#6B5B45]">
            Source: <span className="font-medium text-[#1A1A1A]">{card.sourceSection}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(card.id)}
          aria-label="Dismiss suggestion"
          className="inline-flex items-center gap-1 text-xs text-[#6B5B45] hover:text-[#8B0000] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Dismiss</span>
        </button>
      </div>

      {/* Side-by-side / Stacked Comparison */}
      <ContentComparison
        originalContent={card.originalContent}
        suggestedContent={card.suggestedContent}
        isEditing={isEditing}
        editValue={draftText}
        onEditChange={(val) => {
          setDraftText(val);
          if (editError) setEditError('');
        }}
      />

      {/* Reason / Explanation */}
      <p className="text-xs text-[#6B5B45] leading-relaxed">
        <span className="font-semibold text-[#1A1A1A]">Reason:</span>{' '}
        {card.reason}
      </p>

      {editError && (
        <p role="alert" className="text-xs font-medium text-[#8B0000] flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{editError}</span>
        </p>
      )}

      {copyStatus && (
        <p
          role={copyStatus.ok ? 'status' : 'alert'}
          className={`text-xs font-medium flex items-center gap-1 ${
            copyStatus.ok ? 'text-[#1A1A1A]' : 'text-[#8B0000]'
          }`}
        >
          {copyStatus.ok ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{copyStatus.message}</span>
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>Copy</span>
        </button>

        {!card.advisoryOnly && (
          <>
            <button
              type="button"
              onClick={() => {
                if (isEditing) {
                  setDraftText(card.suggestedContent || '');
                  setIsEditing(false);
                  setEditError('');
                } else {
                  setDraftText(card.suggestedContent || '');
                  setIsEditing(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
              <span>{isEditing ? 'Cancel Edit' : 'Edit Suggestion'}</span>
            </button>

            <button
              type="button"
              onClick={handleAcceptClick}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-xs font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-[#C9A86A]" aria-hidden="true" />
              <span>
                {isEditing ? 'Save & Accept' : 'Accept Suggestion'}
              </span>
            </button>
          </>
        )}
      </div>
    </article>
  );
}
