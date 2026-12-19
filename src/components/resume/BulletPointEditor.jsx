import { Plus, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';

/**
 * Dynamic bullet-point editor for Job Responsibilities and Professional Achievements.
 * Allows adding, editing, removing, and reordering user-entered points.
 */
export default function BulletPointEditor({
  idPrefix,
  label,
  helperText,
  placeholder,
  addLabel,
  items,
  onChange,
}) {
  const list = Array.isArray(items) ? items : [];

  const handleAdd = () => {
    onChange([...list, '']);
  };

  const handleEdit = (idx, value) => {
    const next = list.map((item, i) => (i === idx ? value : item));
    onChange(next);
  };

  const handleRemove = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  const handleMove = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= list.length) return;
    const next = [...list];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-sm font-medium text-[#1A1A1A]">
            {label}{' '}
            <span className="text-xs font-normal text-[#6B5B45]">(Optional)</span>
          </label>
          {helperText && (
            <p className="text-xs text-[#6B5B45] mt-0.5">{helperText}</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] hover:bg-[#E8D5A8] text-xs font-semibold text-[#1A1A1A] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
          <span>{addLabel || 'Add Point'}</span>
        </button>
      </div>

      {list.length === 0 ? (
        <p className="text-xs italic text-[#6B5B45] py-2 px-3 bg-[#E8D5A8]/25 border border-dashed border-[#C9A86A]/70 rounded-sm">
          No points added yet. Click &ldquo;{addLabel || 'Add Point'}&rdquo; to
          add your own bullet points.
        </p>
      ) : (
        <ul className="space-y-2 list-none m-0 p-0">
          {list.map((value, idx) => (
            <li
              key={`${idPrefix}-${idx}`}
              className="flex flex-col sm:flex-row sm:items-center gap-2"
            >
              <div className="flex-1 min-w-0 flex items-center gap-2">
                <span
                  className="text-xs font-semibold text-[#6B5B45] w-5 text-right shrink-0"
                  aria-hidden="true"
                >
                  {idx + 1}.
                </span>
                <label htmlFor={`${idPrefix}-item-${idx}`} className="sr-only">
                  {label} item {idx + 1}
                </label>
                <input
                  id={`${idPrefix}-item-${idx}`}
                  type="text"
                  value={value}
                  onChange={(e) => handleEdit(idx, e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none focus:border-[#8B0000]"
                />
              </div>

              <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, idx - 1)}
                  disabled={idx === 0}
                  aria-label={`Move ${label} ${idx + 1} up`}
                  title="Move Up"
                  className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, idx + 1)}
                  disabled={idx === list.length - 1}
                  aria-label={`Move ${label} ${idx + 1} down`}
                  title="Move Down"
                  className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove ${label} ${idx + 1}`}
                  title="Remove"
                  className="p-2 rounded-sm border border-[#8B0000]/40 bg-[#FFF8E7] text-[#8B0000] hover:bg-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
