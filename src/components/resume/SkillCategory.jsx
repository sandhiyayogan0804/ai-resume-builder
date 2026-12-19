import { useState } from 'react';
import { Trash2, Plus, AlertCircle } from 'lucide-react';
import SkillInput from './SkillInput';
import SkillChip from './SkillChip';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  SKILL_CATEGORY_LABELS,
  findDuplicateSkillAcrossCategories,
} from '../../utils/validation';

/**
 * Renders a single skill category card (Technical Skills, Soft Skills, or
 * Tools & Technologies) with manual addition, optional suggestion pills,
 * editable chips, reordering, and confirmed category clearing.
 */
export default function SkillCategory({
  categoryKey,
  title,
  description,
  placeholder,
  suggestions,
  includeProficiency,
  allSkills,
  onAddSkills,
  onUpdateSkill,
  onMoveCategory,
  onRemoveSkill,
  onReorderSkill,
  onClearCategory,
  onPendingInvalidChange,
}) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [suggestionNotice, setSuggestionNotice] = useState('');

  const items = Array.isArray(allSkills?.[categoryKey])
    ? allSkills[categoryKey]
    : [];

  const handleClickSuggestion = (name) => {
    setSuggestionNotice('');
    const dup = findDuplicateSkillAcrossCategories(allSkills, name);
    if (dup) {
      setSuggestionNotice(
        dup.categoryKey === categoryKey
          ? `"${dup.entry.name}" is already added in ${title}.`
          : `"${dup.entry.name}" already exists in ${SKILL_CATEGORY_LABELS[dup.categoryKey]}.`
      );
      return;
    }
    onAddSkills(categoryKey, [{ name, proficiency: 'Not Specified' }]);
  };

  return (
    <section
      aria-labelledby={`cat-heading-${categoryKey}`}
      className="bg-[#FFF8E7] border border-[#C9A86A] rounded-sm p-4 sm:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#C9A86A]/60">
        <div>
          <h2
            id={`cat-heading-${categoryKey}`}
            className="font-[family-name:var(--font-heading)] text-lg font-bold text-[#1A1A1A]"
          >
            {title} ({items.length})
          </h2>
          {description && (
            <p className="text-xs text-[#6B5B45] mt-0.5">{description}</p>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border border-[#8B0000]/40 bg-[#FFF8E7] hover:bg-[#8B0000] text-xs font-semibold text-[#8B0000] hover:text-[#FFF8E7] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Category</span>
          </button>
        )}
      </div>

      {/* Add Input */}
      <SkillInput
        categoryKey={categoryKey}
        allSkills={allSkills}
        includeProficiency={includeProficiency}
        placeholder={placeholder}
        onAddSkills={onAddSkills}
        onMoveExistingSkill={onMoveCategory}
        onPendingInvalidChange={onPendingInvalidChange}
      />

      {/* Selected Skill Chips */}
      {items.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((skill, idx) => (
            <SkillChip
              key={skill.id}
              skill={skill}
              categoryKey={categoryKey}
              allSkills={allSkills}
              includeProficiency={includeProficiency}
              index={idx}
              totalCount={items.length}
              onUpdateSkill={(skillId, patch) =>
                onUpdateSkill(categoryKey, skillId, patch)
              }
              onMoveCategory={onMoveCategory}
              onRemove={(skillId) => onRemoveSkill(categoryKey, skillId)}
              onMoveOrder={(fromIdx, toIdx) =>
                onReorderSkill(categoryKey, fromIdx, toIdx)
              }
            />
          ))}
        </div>
      ) : (
        <p className="text-xs italic text-[#6B5B45] py-1">
          No {title.toLowerCase()} added yet.
        </p>
      )}

      {/* Optional Selectable Example Suggestions */}
      {Array.isArray(suggestions) && suggestions.length > 0 && (
        <div className="pt-3 border-t border-[#C9A86A]/45">
          <p className="text-xs font-medium text-[#6B5B45] mb-2">
            Optional Example Suggestions (click to add):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((suggestion) => {
              const dup = findDuplicateSkillAcrossCategories(
                allSkills,
                suggestion
              );
              const inThisCat = dup?.categoryKey === categoryKey;

              return (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => handleClickSuggestion(suggestion)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs border transition-colors cursor-pointer ${
                    inThisCat
                      ? 'bg-[#E8D5A8] border-[#C9A86A] text-[#6B5B45] font-medium'
                      : 'bg-[#FFF8E7] border-[#C9A86A]/80 text-[#1A1A1A] hover:bg-[#E8D5A8]'
                  }`}
                >
                  <Plus
                    className={`w-3 h-3 ${
                      inThisCat ? 'text-[#6B5B45]' : 'text-[#8B0000]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{suggestion}</span>
                </button>
              );
            })}
          </div>

          {suggestionNotice && (
            <p
              role="status"
              className="mt-2 text-xs text-[#8B0000] flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{suggestionNotice}</span>
            </p>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmClearOpen}
        title={`Clear ${title}`}
        message={`Are you sure you want to remove all ${items.length} entries from ${title}?`}
        details="This removes all skills in this category from your draft and preview."
        confirmLabel="Clear All"
        cancelLabel="Cancel"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearCategory(categoryKey);
          setConfirmClearOpen(false);
        }}
      />
    </section>
  );
}
