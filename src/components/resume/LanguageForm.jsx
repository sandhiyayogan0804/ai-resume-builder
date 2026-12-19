import { useState, useRef } from 'react';
import {
  Plus,
  Edit2,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { LANGUAGE_SUGGESTIONS } from '../../data/skillSuggestions';
import {
  SKILL_MAX_LENGTH,
  LANGUAGE_PROFICIENCY_OPTIONS,
  validateLanguageName,
  findDuplicateLanguage,
} from '../../utils/validation';

/**
 * Spoken & written Languages section supporting manual entry,
 * optional proficiency selection, quick suggestions, editing, and reordering.
 */
export default function LanguageForm({
  languages,
  onAddLanguage,
  onUpdateLanguage,
  onRemoveLanguage,
  onReorderLanguage,
  onPendingInvalidChange,
}) {
  const [nameInput, setNameInput] = useState('');
  const [proficiency, setProficiency] = useState('Not Specified');
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editProficiency, setEditProficiency] = useState('Not Specified');
  const [editError, setEditError] = useState('');

  const inputRef = useRef(null);
  const list = Array.isArray(languages) ? languages : [];

  const handleAdd = () => {
    setError('');
    const trimmed = nameInput.trim();
    const err = validateLanguageName(trimmed);
    if (err) {
      setError(err);
      onPendingInvalidChange?.(true);
      return;
    }

    const dup = findDuplicateLanguage(list, trimmed);
    if (dup) {
      setError(`"${dup.name}" is already in your languages list.`);
      onPendingInvalidChange?.(true);
      return;
    }

    onAddLanguage({ name: trimmed, proficiency });
    setNameInput('');
    setProficiency('Not Specified');
    onPendingInvalidChange?.(false);
  };

  const handleSuggestionClick = (langName) => {
    setError('');
    if (langName === 'Other') {
      inputRef.current?.focus();
      return;
    }

    const dup = findDuplicateLanguage(list, langName);
    if (dup) {
      setError(`"${dup.name}" is already in your languages list.`);
      return;
    }

    onAddLanguage({ name: langName, proficiency: 'Not Specified' });
  };

  const handleSaveEdit = (langId) => {
    const trimmed = editName.trim();
    const err = validateLanguageName(trimmed);
    if (err) {
      setEditError(err);
      return;
    }

    const dup = findDuplicateLanguage(list, trimmed, { excludeId: langId });
    if (dup) {
      setEditError(`"${dup.name}" already exists in your languages list.`);
      return;
    }

    onUpdateLanguage(langId, {
      name: trimmed,
      proficiency: editProficiency,
    });
    setEditingId(null);
    setEditError('');
  };

  return (
    <section
      aria-labelledby="languages-heading"
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4"
    >
      <div className="pb-3 border-b border-[#C9A86A]/60">
        <h2
          id="languages-heading"
          className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
        >
          Languages ({list.length})
        </h2>
        <p className="text-xs text-[#6B5B45] mt-0.5">
          Add spoken or written languages and your optional proficiency level.
        </p>
      </div>

      {/* Add Language Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
        <div className="flex-1 min-w-0">
          <label
            htmlFor="language-name-input"
            className="block text-xs font-medium text-[#6B5B45] mb-1"
          >
            Language Name
          </label>
          <input
            ref={inputRef}
            id="language-name-input"
            type="text"
            maxLength={SKILL_MAX_LENGTH}
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError('');
              onPendingInvalidChange?.(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder="e.g., English, Tamil, Hindi, German"
            aria-invalid={Boolean(error)}
            className={`w-full px-3.5 py-2 text-sm bg-white border rounded-sm text-[#1A1A1A] placeholder-[#6B5B45]/60 focus:outline-none ${
              error
                ? 'border-[#8B0000] focus:border-[#8B0000]'
                : 'border-[#C9A86A] focus:border-[#8B0000]'
            }`}
          />
        </div>

        <div className="sm:w-56 shrink-0">
          <label
            htmlFor="language-prof-select"
            className="block text-xs font-medium text-[#6B5B45] mb-1"
          >
            Proficiency (Optional)
          </label>
          <select
            id="language-prof-select"
            value={proficiency}
            onChange={(e) => setProficiency(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
          >
            {LANGUAGE_PROFICIENCY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#8B0000] hover:bg-[#680000] text-sm font-semibold text-[#FFF8E7] border border-[#C9A86A]/70 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
          <span>Add Language</span>
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#8B0000] flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {/* Added Languages List */}
      {list.length > 0 ? (
        <ul className="space-y-2 list-none m-0 p-0">
          {list.map((lang, idx) => {
            const isEditing = editingId === lang.id;
            return (
              <li
                key={lang.id}
                className="bg-[#E8D5A8]/35 border border-[#C9A86A] rounded-sm px-3.5 py-2.5"
              >
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={SKILL_MAX_LENGTH}
                        value={editName}
                        onChange={(e) => {
                          setEditName(e.target.value);
                          if (editError) setEditError('');
                        }}
                        aria-label="Edit language name"
                        className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                      />
                      <select
                        value={editProficiency}
                        onChange={(e) => setEditProficiency(e.target.value)}
                        aria-label="Edit language proficiency"
                        className="sm:w-56 px-3 py-1.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A]"
                      >
                        {LANGUAGE_PROFICIENCY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(lang.id)}
                          aria-label="Save language"
                          className="p-2 rounded-sm bg-[#8B0000] text-[#FFF8E7] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setEditError('');
                          }}
                          aria-label="Cancel editing language"
                          className="p-2 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {editError && (
                      <p role="alert" className="text-xs text-[#8B0000]">
                        {editError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-[#1A1A1A] break-words">
                        {lang.name}
                      </span>
                      {lang.proficiency &&
                        lang.proficiency !== 'Not Specified' && (
                          <span className="text-xs px-2 py-0.5 rounded-sm bg-[#FFF8E7] border border-[#C9A86A] text-[#6B5B45]">
                            {lang.proficiency}
                          </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onReorderLanguage(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label={`Move ${lang.name} up`}
                        className="p-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorderLanguage(idx, idx + 1)}
                        disabled={idx === list.length - 1}
                        aria-label={`Move ${lang.name} down`}
                        className="p-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(lang.id);
                          setEditName(lang.name);
                          setEditProficiency(lang.proficiency || 'Not Specified');
                          setEditError('');
                        }}
                        aria-label={`Edit ${lang.name}`}
                        className="p-1.5 rounded-sm border border-[#C9A86A] bg-[#FFF8E7] text-[#1A1A1A] hover:bg-[#E8D5A8] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#8B0000]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveLanguage(lang.id)}
                        aria-label={`Remove ${lang.name}`}
                        className="p-1.5 rounded-sm border border-[#8B0000]/40 bg-[#FFF8E7] text-[#8B0000] hover:bg-[#8B0000] hover:text-[#FFF8E7] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs italic text-[#6B5B45]">
          No languages added yet.
        </p>
      )}

      {/* Optional Language Suggestions */}
      <div className="pt-3 border-t border-[#C9A86A]/45">
        <p className="text-xs font-medium text-[#6B5B45] mb-2">
          Optional Language Suggestions (click to add):
        </p>
        <div className="flex flex-wrap gap-1.5">
          {[...LANGUAGE_SUGGESTIONS, 'Other'].map((langName) => {
            const exists =
              langName !== 'Other' && Boolean(findDuplicateLanguage(list, langName));
            return (
              <button
                key={langName}
                type="button"
                onClick={() => handleSuggestionClick(langName)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs border transition-colors cursor-pointer ${
                  exists
                    ? 'bg-[#E8D5A8] border-[#C9A86A] text-[#6B5B45] font-medium'
                    : 'bg-[#FFF8E7] border-[#C9A86A]/80 text-[#1A1A1A] hover:bg-[#E8D5A8]'
                }`}
              >
                <Plus
                  className={`w-3 h-3 ${
                    exists ? 'text-[#6B5B45]' : 'text-[#8B0000]'
                  }`}
                  aria-hidden="true"
                />
                <span>{langName}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
