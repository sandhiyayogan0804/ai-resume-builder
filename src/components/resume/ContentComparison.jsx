/**
 * Side-by-side (desktop) / stacked (mobile) comparison of Original Content
 * and Suggested Content (or editable text area during inline editing).
 */
export default function ContentComparison({
  originalContent,
  suggestedContent,
  isEditing,
  editValue,
  onEditChange,
}) {
  const hasOriginal =
    typeof originalContent === 'string' && originalContent.trim().length > 0;

  return (
    <div
      className={`grid grid-cols-1 gap-3 ${
        hasOriginal ? 'md:grid-cols-2' : ''
      }`}
    >
      {hasOriginal && (
        <div className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm p-3">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-[#6B5B45] mb-1">
            Original Content
          </p>
          <p className="text-xs sm:text-sm text-[#1A1A1A] whitespace-pre-line break-words leading-relaxed">
            {originalContent}
          </p>
        </div>
      )}

      <div className="bg-white border border-[#C9A86A] rounded-sm p-3">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8B0000] mb-1">
          {isEditing ? 'Edit Suggestion Before Accepting' : 'Suggested Content'}
        </p>

        {isEditing ? (
          <textarea
            rows={4}
            value={editValue}
            onChange={(e) => onEditChange(e.target.value)}
            aria-label="Edit suggested content"
            className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FFF8E7]/40 border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
          />
        ) : (
          <p className="text-xs sm:text-sm text-[#1A1A1A] whitespace-pre-line break-words leading-relaxed">
            {suggestedContent}
          </p>
        )}
      </div>
    </div>
  );
}
